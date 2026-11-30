import "server-only";
import { headers } from "next/headers";
import type { Prisma } from "@prisma/client";
import { db } from "./db";
import { ageOn } from "./utils";

export type ComplianceEventType =
  | "AGE_DECLARED"
  | "AGE_VERIFIED"
  | "AGE_REJECTED"
  | "AGE_STATUS_RESET"
  | "USE_DECLARATION"
  | "CHECKOUT_BLOCKED"
  | "JURISDICTION_BLOCKED"
  | "ORDER_HELD_FOR_VERIFICATION";

export async function logComplianceEvent(input: {
  type: ComplianceEventType;
  userId?: string | null;
  orderId?: string | null;
  detail?: Prisma.InputJsonValue;
  tx?: Prisma.TransactionClient;
}) {
  let ipAddress: string | null = null;
  let userAgent: string | null = null;
  try {
    const h = await headers();
    ipAddress = h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? h.get("x-real-ip");
    userAgent = h.get("user-agent");
  } catch {
    // outside a request (e.g. seed script)
  }
  const client = input.tx ?? db;
  await client.complianceEvent.create({
    data: {
      type: input.type,
      userId: input.userId ?? null,
      orderId: input.orderId ?? null,
      detail: input.detail,
      ipAddress,
      userAgent: userAgent?.slice(0, 500) ?? null,
    },
  });
}

export function meetsMinimumAge(dob: Date | null | undefined, minimumAge: number): boolean {
  if (!dob) return false;
  return ageOn(dob) >= minimumAge;
}

export const SAFETY_NOTICE =
  "Strictly 18+. Sold only for culinary and catering use. Not for inhalation or human consumption. Misuse of nitrous oxide is a criminal offence and can cause serious harm, including nerve damage, burns and death.";
