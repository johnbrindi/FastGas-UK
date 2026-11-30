import "server-only";
import { randomBytes } from "node:crypto";
import type { OrderStatus, Prisma } from "@prisma/client";
import { db } from "./db";

export const ORDER_STATUS_LABEL: Record<OrderStatus, string> = {
  AWAITING_VERIFICATION: "Awaiting age verification",
  PENDING_PAYMENT: "Pending payment",
  PAID: "Paid",
  PROCESSING: "Processing",
  SHIPPED: "Shipped",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
  REFUNDED: "Refunded",
};

export const ORDER_STATUS_TONE: Record<OrderStatus, "warning" | "muted" | "success" | "accent" | "destructive" | "default"> = {
  AWAITING_VERIFICATION: "warning",
  PENDING_PAYMENT: "warning",
  PAID: "success",
  PROCESSING: "accent",
  SHIPPED: "accent",
  DELIVERED: "success",
  CANCELLED: "destructive",
  REFUNDED: "muted",
};

/** Allowed manual transitions (admin). */
export const NEXT_STATUSES: Record<OrderStatus, OrderStatus[]> = {
  AWAITING_VERIFICATION: ["PENDING_PAYMENT", "CANCELLED"],
  PENDING_PAYMENT: ["PAID", "CANCELLED"],
  PAID: ["PROCESSING", "REFUNDED", "CANCELLED"],
  PROCESSING: ["SHIPPED", "REFUNDED", "CANCELLED"],
  SHIPPED: ["DELIVERED", "REFUNDED"],
  DELIVERED: ["REFUNDED"],
  CANCELLED: [],
  REFUNDED: [],
};

export function newOrderNumber() {
  const d = new Date();
  const ymd = `${String(d.getFullYear()).slice(2)}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
  return `SG-${ymd}-${randomBytes(3).toString("hex").toUpperCase()}`;
}

/** Returns reserved stock to inventory. Must run inside a transaction. */
async function restoreStock(tx: Prisma.TransactionClient, orderId: string) {
  const items = await tx.orderItem.findMany({ where: { orderId } });
  for (const item of items) {
    if (item.variantId) await tx.productVariant.updateMany({ where: { id: item.variantId }, data: { stock: { increment: item.quantity } } });
    else if (item.productId) await tx.product.updateMany({ where: { id: item.productId }, data: { stock: { increment: item.quantity } } });
    if (item.productId) await tx.product.updateMany({ where: { id: item.productId }, data: { soldCount: { decrement: item.quantity } } });
  }
}

export async function changeOrderStatus(orderId: string, status: OrderStatus, note?: string) {
  return db.$transaction(async (tx) => {
    const order = await tx.order.findUniqueOrThrow({ where: { id: orderId } });
    if (order.status === status) return order;
    if (!NEXT_STATUSES[order.status].includes(status)) {
      throw new Error(`Cannot move an order from ${ORDER_STATUS_LABEL[order.status]} to ${ORDER_STATUS_LABEL[status]}.`);
    }
    if (status === "CANCELLED" && ["AWAITING_VERIFICATION", "PENDING_PAYMENT", "PAID", "PROCESSING"].includes(order.status)) {
      await restoreStock(tx, orderId);
    }
    const updated = await tx.order.update({ where: { id: orderId }, data: { status } });
    await tx.orderEvent.create({ data: { orderId, status, note: note ?? null } });
    return updated;
  });
}

/** Idempotently records a successful payment and moves the order to PAID. */
export async function markOrderPaid(orderId: string, providerRef: string, amount: number, currency: string) {
  return db.$transaction(async (tx) => {
    const order = await tx.order.findUniqueOrThrow({ where: { id: orderId } });
    const existing = await tx.payment.findUnique({ where: { providerRef } });
    if (existing?.status === "SUCCEEDED") return order;
    if (amount !== order.total || currency.toUpperCase() !== order.currency.toUpperCase()) {
      throw new Error(`Payment amount mismatch for order ${order.orderNumber}`);
    }
    if (existing) {
      await tx.payment.update({ where: { id: existing.id }, data: { status: "SUCCEEDED", amount } });
    } else {
      const pending = await tx.payment.findFirst({ where: { orderId, status: "PENDING", method: "STRIPE" } });
      if (pending) await tx.payment.update({ where: { id: pending.id }, data: { status: "SUCCEEDED", providerRef, amount } });
      else await tx.payment.create({ data: { orderId, method: "STRIPE", providerRef, amount, currency: order.currency, status: "SUCCEEDED" } });
    }
    if (order.status === "PENDING_PAYMENT") {
      await tx.order.update({ where: { id: orderId }, data: { status: "PAID" } });
      await tx.orderEvent.create({ data: { orderId, status: "PAID", note: "Card payment received" } });
    }
    return order;
  });
}
