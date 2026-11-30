"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import type { OrderStatus, Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { assertAdmin } from "@/lib/auth/session";
import { hashToken, newToken } from "@/lib/auth/tokens";
import { logComplianceEvent } from "@/lib/compliance";
import { toMinor } from "@/lib/money";
import { changeOrderStatus } from "@/lib/orders";
import { DEFAULT_SETTINGS } from "@/lib/settings";
import { slugify } from "@/lib/utils";
import { fieldErrors, type FormState } from "@/lib/validation";

const str = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();
const optStr = (fd: FormData, k: string) => str(fd, k) || null;
const bool = (fd: FormData, k: string) => fd.get(k) === "on" || fd.get(k) === "true";
const int = (fd: FormData, k: string, fallback = 0) => {
  const n = Number.parseInt(str(fd, k), 10);
  return Number.isFinite(n) ? n : fallback;
};

function prismaMessage(e: unknown): string {
  if (e && typeof e === "object" && "code" in e && (e as { code: string }).code === "P2002") {
    const target = (e as { meta?: { target?: string[] } }).meta?.target?.join(", ") ?? "field";
    return `That ${target} is already in use.`;
  }
  return e instanceof Error ? e.message : "Something went wrong.";
}

/* ------------------------------------------------------------------ Products */

const imageSchema = z.object({ url: z.string().min(1).max(500), alt: z.string().max(200).nullable().optional() });
const variantSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(1, "Variant name required").max(120),
  sku: z.string().min(1, "Variant SKU required").max(60),
  price: z.number().int().min(0),
  salePrice: z.number().int().min(0).nullable(),
  stock: z.number().int().min(0),
});
const specSchema = z.object({ label: z.string().min(1).max(80), value: z.string().min(1).max(300) });

const productSchema = z
  .object({
    name: z.string().min(2, "Name is required.").max(200),
    slug: z.string().max(100),
    sku: z.string().min(1, "SKU is required.").max(60),
    shortDescription: z.string().max(400).nullable(),
    description: z.string().max(20000).nullable(),
    categoryId: z.string().nullable(),
    brandId: z.string().nullable(),
    price: z.number({ message: "Enter a valid price." }).int().min(0),
    salePrice: z.number().int().min(0).nullable(),
    wholesalePrice: z.number().int().min(0).nullable(),
    wholesaleMinQty: z.number().int().min(1),
    stock: z.number().int().min(0, "Stock can't be negative."),
  })
  .refine((d) => d.salePrice === null || d.salePrice < d.price, { message: "Sale price must be lower than the regular price.", path: ["salePrice"] })
  .refine((d) => d.wholesalePrice === null || d.wholesalePrice <= (d.salePrice ?? d.price), {
    message: "Wholesale price should not exceed the retail price.",
    path: ["wholesalePrice"],
  });

export async function saveProductAction(_: FormState, fd: FormData): Promise<FormState> {
  await assertAdmin();
  const id = str(fd, "id");
  const parsed = productSchema.safeParse({
    name: str(fd, "name"),
    slug: slugify(str(fd, "slug") || str(fd, "name")),
    sku: str(fd, "sku").toUpperCase(),
    shortDescription: optStr(fd, "shortDescription"),
    description: optStr(fd, "description"),
    categoryId: optStr(fd, "categoryId"),
    brandId: optStr(fd, "brandId"),
    price: toMinor(str(fd, "price")) ?? Number.NaN,
    salePrice: toMinor(str(fd, "salePrice")),
    wholesalePrice: toMinor(str(fd, "wholesalePrice")),
    wholesaleMinQty: Math.max(1, int(fd, "wholesaleMinQty", 1)),
    stock: int(fd, "stock"),
  });
  if (!parsed.success) return { errors: fieldErrors(parsed.error), message: "Please fix the highlighted fields." };

  let images, variants, specs;
  try {
    images = z.array(imageSchema).max(20).parse(JSON.parse(str(fd, "images") || "[]"));
    variants = z.array(variantSchema).max(30).parse(JSON.parse(str(fd, "variants") || "[]"));
    specs = z.array(specSchema).max(40).parse(JSON.parse(str(fd, "specs") || "[]"));
  } catch (e) {
    return { message: e instanceof z.ZodError ? e.issues[0]?.message : "Images, variants or specifications are invalid." };
  }

  const data = {
    ...parsed.data,
    isActive: bool(fd, "isActive"),
    isFeatured: bool(fd, "isFeatured"),
    isBestseller: bool(fd, "isBestseller"),
    isNew: bool(fd, "isNew"),
    ageRestricted: bool(fd, "ageRestricted"),
    wholesaleAvailable: bool(fd, "wholesaleAvailable"),
    specifications: specs as Prisma.InputJsonValue,
  };

  let savedId = id;
  try {
    await db.$transaction(
      async (tx) => {
        if (id) {
          await tx.product.update({ where: { id }, data });
        } else {
          savedId = (await tx.product.create({ data })).id;
        }
        await tx.productImage.deleteMany({ where: { productId: savedId } });
        if (images.length) {
          await tx.productImage.createMany({ data: images.map((img, i) => ({ productId: savedId, url: img.url, alt: img.alt ?? data.name, sortOrder: i })) });
        }
        const keep = variants.filter((v) => v.id).map((v) => v.id!);
        await tx.productVariant.deleteMany({ where: { productId: savedId, id: { notIn: keep } } });
        for (const [i, v] of variants.entries()) {
          const vData = { name: v.name, sku: v.sku.toUpperCase(), price: v.price, salePrice: v.salePrice, stock: v.stock, sortOrder: i };
          if (v.id) await tx.productVariant.update({ where: { id: v.id, productId: savedId }, data: vData });
          else await tx.productVariant.create({ data: { ...vData, productId: savedId } });
        }
      },
      { timeout: 30000 },
    );
  } catch (e) {
    return { message: prismaMessage(e) };
  }
  revalidatePath("/admin/products");
  revalidatePath("/products");
  if (!id) redirect(`/admin/products/${savedId}?created=1`);
  return { ok: true, message: "Product saved." };
}

export async function deleteProductAction(fd: FormData) {
  await assertAdmin();
  await db.product.delete({ where: { id: str(fd, "id") } });
  revalidatePath("/admin/products");
  redirect("/admin/products?deleted=1");
}

export async function quickUpdateProductAction(fd: FormData) {
  await assertAdmin();
  const id = str(fd, "id");
  const price = toMinor(str(fd, "price"));
  const stock = Number.parseInt(str(fd, "stock"), 10);
  const data: Prisma.ProductUpdateInput = {};
  if (price !== null) data.price = price;
  if (Number.isFinite(stock) && stock >= 0) data.stock = stock;
  if (fd.has("isActive")) data.isActive = str(fd, "isActive") === "true";
  await db.product.update({ where: { id }, data });
  revalidatePath("/admin/products");
}

/* --------------------------------------------------------------- Categories */

export async function saveCategoryAction(_: FormState, fd: FormData): Promise<FormState> {
  await assertAdmin();
  const id = str(fd, "id");
  const name = str(fd, "name");
  if (name.length < 2) return { errors: { name: "Name is required." } };
  const data = {
    name,
    slug: slugify(str(fd, "slug") || name),
    description: optStr(fd, "description"),
    imageUrl: optStr(fd, "imageUrl"),
    sortOrder: int(fd, "sortOrder"),
  };
  try {
    if (id) await db.category.update({ where: { id }, data });
    else await db.category.create({ data });
  } catch (e) {
    return { message: prismaMessage(e) };
  }
  revalidatePath("/admin/categories");
  return { ok: true, message: id ? "Category updated." : "Category created." };
}

export async function deleteCategoryAction(fd: FormData) {
  await assertAdmin();
  await db.category.delete({ where: { id: str(fd, "id") } }); // products keep existing with no category (onDelete: SetNull)
  revalidatePath("/admin/categories");
}

export async function saveBrandAction(fd: FormData) {
  await assertAdmin();
  const name = str(fd, "name");
  if (name.length < 2) return;
  await db.brand.upsert({ where: { slug: slugify(name) }, create: { name, slug: slugify(name) }, update: {} });
  revalidatePath("/admin/categories");
}

/* ------------------------------------------------------------------- Orders */

export async function updateOrderStatusAction(_: FormState, fd: FormData): Promise<FormState> {
  await assertAdmin();
  const status = str(fd, "status") as OrderStatus;
  try {
    await changeOrderStatus(str(fd, "id"), status, optStr(fd, "note") ?? "Updated by staff");
  } catch (e) {
    return { message: prismaMessage(e) };
  }
  revalidatePath(`/admin/orders/${str(fd, "id")}`);
  return { ok: true, message: "Order status updated." };
}

/** Records a bank-transfer payment as received. */
export async function markBankTransferPaidAction(fd: FormData) {
  await assertAdmin();
  const id = str(fd, "id");
  await db.$transaction(async (tx) => {
    const order = await tx.order.findUniqueOrThrow({ where: { id } });
    if (order.status !== "PENDING_PAYMENT" || order.paymentMethod !== "BANK_TRANSFER") return;
    await tx.payment.updateMany({ where: { orderId: id, status: "PENDING" }, data: { status: "SUCCEEDED" } });
    await tx.order.update({ where: { id }, data: { status: "PAID" } });
    await tx.orderEvent.create({ data: { orderId: id, status: "PAID", note: "Bank transfer received" } });
  });
  revalidatePath(`/admin/orders/${id}`);
}

/* ---------------------------------------------------------------- Customers */

export async function setAgeStatusAction(fd: FormData) {
  const admin = await assertAdmin();
  const userId = str(fd, "userId");
  const status = str(fd, "status") as "VERIFIED" | "REJECTED" | "UNVERIFIED";
  const method = optStr(fd, "method") ?? "manual review";
  if (!["VERIFIED", "REJECTED", "UNVERIFIED"].includes(status)) return;

  const released: string[] = [];
  await db.$transaction(async (tx) => {
    await tx.user.update({
      where: { id: userId },
      data: { ageStatus: status, ageVerifiedAt: status === "VERIFIED" ? new Date() : null, ageVerificationMethod: status === "UNVERIFIED" ? null : method },
    });
    if (status === "VERIFIED") {
      // Release any held orders for payment.
      const held = await tx.order.findMany({ where: { userId, status: "AWAITING_VERIFICATION" } });
      for (const o of held) {
        await tx.order.update({ where: { id: o.id }, data: { status: "PENDING_PAYMENT" } });
        await tx.orderEvent.create({ data: { orderId: o.id, status: "PENDING_PAYMENT", note: "Age verified — ready for payment." } });
        released.push(o.id);
      }
    }
  });
  if (status === "REJECTED") {
    const held = await db.order.findMany({ where: { userId, status: { in: ["AWAITING_VERIFICATION", "PENDING_PAYMENT"] } } });
    for (const o of held) {
      await changeOrderStatus(o.id, "CANCELLED", "Cancelled — age could not be verified.");
    }
  }
  await logComplianceEvent({
    type: status === "VERIFIED" ? "AGE_VERIFIED" : status === "REJECTED" ? "AGE_REJECTED" : "AGE_STATUS_RESET",
    userId,
    detail: { by: admin.email, method, releasedOrders: released.length },
  });
  revalidatePath(`/admin/customers/${userId}`);
  revalidatePath("/admin/orders");
}

export async function setUserRoleAction(fd: FormData) {
  const admin = await assertAdmin();
  const userId = str(fd, "userId");
  const role = str(fd, "role") === "ADMIN" ? "ADMIN" : "CUSTOMER";
  if (userId === admin.id) return; // can't change own role
  await db.user.update({ where: { id: userId }, data: { role } });
  revalidatePath(`/admin/customers/${userId}`);
}

export async function setWholesaleStatusAction(fd: FormData) {
  await assertAdmin();
  const userId = str(fd, "userId");
  const status = str(fd, "status") as "NONE" | "APPROVED" | "REJECTED";
  if (!["NONE", "APPROVED", "REJECTED"].includes(status)) return;
  await db.user.update({ where: { id: userId }, data: { wholesaleStatus: status } });
  revalidatePath(`/admin/customers/${userId}`);
}

/* ---------------------------------------------------------------- Wholesale */

export async function reviewApplicationAction(fd: FormData) {
  const admin = await assertAdmin();
  const id = str(fd, "id");
  const decision = str(fd, "decision") === "APPROVED" ? "APPROVED" : "REJECTED";
  await db.$transaction(async (tx) => {
    const app = await tx.wholesaleApplication.update({
      where: { id },
      data: { status: decision, reviewNote: optStr(fd, "reviewNote"), reviewedAt: new Date(), reviewedById: admin.id },
    });
    await tx.user.update({ where: { id: app.userId }, data: { wholesaleStatus: decision, companyName: app.companyName } });
  });
  revalidatePath("/admin/wholesale");
}

export async function updateEnquiryStatusAction(fd: FormData) {
  await assertAdmin();
  const status = str(fd, "status") as "NEW" | "IN_PROGRESS" | "CLOSED";
  if (!["NEW", "IN_PROGRESS", "CLOSED"].includes(status)) return;
  await db.enquiry.update({ where: { id: str(fd, "id") }, data: { status } });
  revalidatePath("/admin/wholesale");
}

/* ---------------------------------------------------------------- Discounts */

export async function saveDiscountAction(_: FormState, fd: FormData): Promise<FormState> {
  await assertAdmin();
  const id = str(fd, "id");
  const type = str(fd, "type") === "FIXED" ? "FIXED" : "PERCENT";
  const code = str(fd, "code").toUpperCase().replace(/\s+/g, "");
  const value = type === "PERCENT" ? int(fd, "value") : toMinor(str(fd, "value"));
  const errors: Record<string, string> = {};
  if (!/^[A-Z0-9_-]{3,40}$/.test(code)) errors.code = "Use 3–40 letters, numbers, - or _.";
  if (value === null || value <= 0 || (type === "PERCENT" && value > 100)) errors.value = type === "PERCENT" ? "Enter 1–100." : "Enter an amount.";
  if (Object.keys(errors).length) return { errors };
  const data = {
    code,
    type,
    value: value!,
    description: optStr(fd, "description"),
    minSubtotal: toMinor(str(fd, "minSubtotal")) ?? 0,
    maxUses: str(fd, "maxUses") ? int(fd, "maxUses") : null,
    startsAt: str(fd, "startsAt") ? new Date(str(fd, "startsAt")) : null,
    endsAt: str(fd, "endsAt") ? new Date(str(fd, "endsAt")) : null,
    isActive: bool(fd, "isActive"),
  } as const;
  try {
    if (id) await db.discount.update({ where: { id }, data });
    else await db.discount.create({ data });
  } catch (e) {
    return { message: prismaMessage(e) };
  }
  revalidatePath("/admin/discounts");
  return { ok: true, message: "Discount saved." };
}

export async function deleteDiscountAction(fd: FormData) {
  await assertAdmin();
  await db.discount.delete({ where: { id: str(fd, "id") } });
  revalidatePath("/admin/discounts");
}

/* ------------------------------------------------------------------ Banners */

export async function saveBannerAction(_: FormState, fd: FormData): Promise<FormState> {
  await assertAdmin();
  const id = str(fd, "id");
  const title = str(fd, "title");
  if (title.length < 2) return { errors: { title: "Title is required." } };
  const data = {
    placement: str(fd, "placement") === "HERO" ? ("HERO" as const) : ("ANNOUNCEMENT" as const),
    title,
    subtitle: optStr(fd, "subtitle"),
    linkUrl: optStr(fd, "linkUrl"),
    linkLabel: optStr(fd, "linkLabel"),
    imageUrl: optStr(fd, "imageUrl"),
    isActive: bool(fd, "isActive"),
    sortOrder: int(fd, "sortOrder"),
  };
  if (id) await db.banner.update({ where: { id }, data });
  else await db.banner.create({ data });
  revalidatePath("/admin/banners");
  revalidatePath("/", "layout");
  return { ok: true, message: "Banner saved." };
}

export async function deleteBannerAction(fd: FormData) {
  await assertAdmin();
  await db.banner.delete({ where: { id: str(fd, "id") } });
  revalidatePath("/admin/banners");
}

/* --------------------------------------------------------------------- FAQs */

export async function saveFaqAction(_: FormState, fd: FormData): Promise<FormState> {
  await assertAdmin();
  const id = str(fd, "id");
  const question = str(fd, "question");
  const answer = str(fd, "answer");
  const errors: Record<string, string> = {};
  if (question.length < 5) errors.question = "Question is required.";
  if (answer.length < 5) errors.answer = "Answer is required.";
  if (Object.keys(errors).length) return { errors };
  const data = { question, answer, category: str(fd, "category") || "General", sortOrder: int(fd, "sortOrder"), isPublished: bool(fd, "isPublished") };
  if (id) await db.faq.update({ where: { id }, data });
  else await db.faq.create({ data });
  revalidatePath("/admin/faqs");
  return { ok: true, message: "FAQ saved." };
}

export async function deleteFaqAction(fd: FormData) {
  await assertAdmin();
  await db.faq.delete({ where: { id: str(fd, "id") } });
  revalidatePath("/admin/faqs");
}

/* -------------------------------------------------------------------- Pages */

export async function savePageAction(_: FormState, fd: FormData): Promise<FormState> {
  await assertAdmin();
  const id = str(fd, "id");
  const title = str(fd, "title");
  const body = str(fd, "body");
  const errors: Record<string, string> = {};
  if (title.length < 2) errors.title = "Title is required.";
  if (body.length < 2) errors.body = "Content is required.";
  if (Object.keys(errors).length) return { errors };
  const data = {
    title,
    body,
    slug: slugify(str(fd, "slug") || title),
    excerpt: optStr(fd, "excerpt"),
    type: str(fd, "type") === "POST" ? ("POST" as const) : ("PAGE" as const),
    isPublished: bool(fd, "isPublished"),
  };
  try {
    if (id) await db.contentPage.update({ where: { id }, data });
    else await db.contentPage.create({ data });
  } catch (e) {
    return { message: prismaMessage(e) };
  }
  revalidatePath("/admin/pages");
  return { ok: true, message: "Saved." };
}

export async function deletePageAction(fd: FormData) {
  await assertAdmin();
  await db.contentPage.delete({ where: { id: str(fd, "id") } });
  revalidatePath("/admin/pages");
}

/* ----------------------------------------------------------------- Settings */

export async function saveSettingsAction(_: FormState, fd: FormData): Promise<FormState> {
  await assertAdmin();
  const countries = str(fd, "allowedCountries")
    .split(/[\s,]+/)
    .map((c) => c.trim().toUpperCase())
    .filter((c) => /^[A-Z]{2}$/.test(c));
  const currency = str(fd, "currency").toUpperCase();
  const errors: Record<string, string> = {};
  if (!/^[A-Z]{3}$/.test(currency)) errors.currency = "Use a 3-letter ISO currency code, e.g. GBP.";
  if (!countries.length) errors.allowedCountries = "List at least one 2-letter country code.";
  const minimumAge = int(fd, "minimumAge", 18);
  if (minimumAge < 18) errors.minimumAge = "Minimum age cannot be lower than 18.";
  const whatsapp = str(fd, "whatsappNumber");
  if (whatsapp && !/^\+?[\d\s()-]{8,20}$/.test(whatsapp)) errors.whatsappNumber = "Enter the number with country code, e.g. +44 7343 053226.";
  const urls = { instagramUrl: str(fd, "instagramUrl"), xUrl: str(fd, "xUrl") };
  for (const [k, v] of Object.entries(urls)) if (v && !/^https:\/\/\S+$/.test(v)) errors[k] = "Use a full https:// link.";
  const testimonials = str(fd, "testimonials")
    .split("\n")
    .map((l) => l.split("|").map((p) => p.trim()))
    .filter((p) => p.some(Boolean));
  if (testimonials.some((p) => p.length !== 3 || !p[0] || !p[2])) errors.testimonials = "One review per line: Name | Location | Review.";
  if (Object.keys(errors).length) return { errors };

  const values: Partial<typeof DEFAULT_SETTINGS> = {
    storeName: str(fd, "storeName") || DEFAULT_SETTINGS.storeName,
    currency,
    allowedCountries: countries,
    shippingFlat: toMinor(str(fd, "shippingFlat")) ?? 0,
    freeShippingThreshold: toMinor(str(fd, "freeShippingThreshold")) ?? 0,
    wholesaleShippingFlat: toMinor(str(fd, "wholesaleShippingFlat")) ?? 0,
    requireIdVerification: bool(fd, "requireIdVerification"),
    minimumAge,
    supportEmail: str(fd, "supportEmail"),
    supportPhone: str(fd, "supportPhone"),
    whatsappNumber: str(fd, "whatsappNumber"),
    ...urls,
    testimonials: testimonials.map(([name, location, quote]) => ({ name, location, quote })),
    bankTransferDetails: str(fd, "bankTransferDetails"),
  };
  await db.$transaction(
    Object.entries(values).map(([key, value]) =>
      db.siteSetting.upsert({ where: { key }, create: { key, value: value as Prisma.InputJsonValue }, update: { value: value as Prisma.InputJsonValue } }),
    ),
  );
  revalidatePath("/", "layout");
  return { ok: true, message: "Settings saved." };
}

/* ----------------------------------------------------------- Password reset */

/** Creates a one-hour password reset link for a customer, for staff to send them (e.g. on WhatsApp). */
export async function createResetLinkAction(_: FormState, fd: FormData): Promise<FormState> {
  await assertAdmin();
  const userId = str(fd, "userId");
  const user = await db.user.findUnique({ where: { id: userId }, select: { id: true } });
  if (!user) return { message: "Customer not found." };
  const token = newToken();
  // Only the most recent link stays valid.
  await db.passwordResetToken.deleteMany({ where: { userId, usedAt: null } });
  await db.passwordResetToken.create({ data: { id: hashToken(token), userId, expiresAt: new Date(Date.now() + 60 * 60 * 1000) } });
  const base = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
  return { ok: true, message: `${base}/reset-password?token=${token}` };
}
