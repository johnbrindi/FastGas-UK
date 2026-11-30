"use server";

import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth/session";
import { clientIp, rateLimit, tooMany } from "@/lib/rate-limit";
import { contactSchema, fieldErrors, formObject, wholesaleApplicationSchema, type FormState } from "@/lib/validation";

export async function contactAction(_: FormState, fd: FormData): Promise<FormState> {
  // Honeypot: real users never fill this hidden field.
  if (fd.get("website_url")) return { ok: true, message: "Thanks — we'll be in touch shortly." };
  const parsed = contactSchema.safeParse(formObject(fd));
  if (!parsed.success) return { errors: fieldErrors(parsed.error) };
  const limited = rateLimit(`contact:${await clientIp()}`, 5, 10 * 60 * 1000);
  if (!limited.ok) return { message: tooMany(limited.retryAfterSec) };
  const type = fd.get("type") === "WHOLESALE" ? "WHOLESALE" : "CONTACT";
  await db.enquiry.create({ data: { ...parsed.data, type } });
  return { ok: true, message: "Thanks — your message has been received. Our team usually replies within one working day." };
}

export async function wholesaleApplicationAction(_: FormState, fd: FormData): Promise<FormState> {
  const user = await getCurrentUser();
  if (!user) return { message: "Please sign in or create an account before applying." };
  if (user.wholesaleStatus === "APPROVED") return { ok: true, message: "Your trade account is already approved." };
  const pending = await db.wholesaleApplication.findFirst({ where: { userId: user.id, status: "PENDING" } });
  if (pending) return { ok: true, message: "You already have an application under review." };
  const limited = rateLimit(`wholesale:${user.id}`, 3, 60 * 60 * 1000);
  if (!limited.ok) return { message: tooMany(limited.retryAfterSec) };
  const parsed = wholesaleApplicationSchema.safeParse(formObject(fd, ["confirmBusiness"]));
  if (!parsed.success) return { errors: fieldErrors(parsed.error), message: "Please check the highlighted fields." };
  const { confirmBusiness: _c, ...data } = parsed.data;
  await db.$transaction([
    db.wholesaleApplication.create({ data: { ...data, userId: user.id } }),
    db.user.update({ where: { id: user.id }, data: { wholesaleStatus: "PENDING", companyName: data.companyName } }),
  ]);
  return { ok: true, message: "Application submitted. Our trade desk will review it and email you with a decision." };
}
