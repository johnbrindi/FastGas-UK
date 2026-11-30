"use server";

import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { hashPassword, verifyPassword } from "@/lib/auth/password";
import { createSession, destroySession } from "@/lib/auth/session";
import { hashToken } from "@/lib/auth/tokens";
import { logComplianceEvent, meetsMinimumAge } from "@/lib/compliance";
import { clientIp, rateLimit, tooMany } from "@/lib/rate-limit";
import { getSettings } from "@/lib/settings";
import { fieldErrors, formObject, loginSchema, registerSchema, resetPasswordSchema, type FormState } from "@/lib/validation";

function safeNext(next: unknown): string {
  return typeof next === "string" && next.startsWith("/") && !next.startsWith("//") ? next : "/account";
}

export async function registerAction(_: FormState, fd: FormData): Promise<FormState> {
  const limited = rateLimit(`register:${await clientIp()}`, 5, 60 * 60 * 1000);
  if (!limited.ok) return { message: tooMany(limited.retryAfterSec) };
  const parsed = registerSchema.safeParse(formObject(fd, ["acceptTerms"]));
  if (!parsed.success) return { errors: fieldErrors(parsed.error) };
  const data = parsed.data;
  const settings = await getSettings();
  const dob = new Date(`${data.dateOfBirth}T00:00:00Z`);
  if (Number.isNaN(dob.getTime()) || dob > new Date()) return { errors: { dateOfBirth: "Enter a valid date of birth." } };
  if (!meetsMinimumAge(dob, settings.minimumAge)) {
    await logComplianceEvent({ type: "CHECKOUT_BLOCKED", detail: { reason: "underage_registration", email: data.email } });
    return { errors: { dateOfBirth: `You must be ${settings.minimumAge} or over to create an account.` } };
  }
  const existing = await db.user.findUnique({ where: { email: data.email } });
  if (existing) return { errors: { email: "An account with this email already exists. Try signing in." } };

  const user = await db.user.create({
    data: { name: data.name, email: data.email, passwordHash: await hashPassword(data.password), dateOfBirth: dob },
  });
  await logComplianceEvent({ type: "AGE_DECLARED", userId: user.id, detail: { dateOfBirth: data.dateOfBirth, source: "registration" } });
  await createSession(user.id);
  redirect(safeNext(fd.get("next")));
}

export async function loginAction(_: FormState, fd: FormData): Promise<FormState> {
  const parsed = loginSchema.safeParse(formObject(fd));
  if (!parsed.success) return { errors: fieldErrors(parsed.error) };
  const ip = await clientIp();
  const byIp = rateLimit(`login-ip:${ip}`, 30, 15 * 60 * 1000);
  const byEmail = rateLimit(`login-email:${parsed.data.email}`, 8, 15 * 60 * 1000);
  if (!byIp.ok || !byEmail.ok) return { message: tooMany(Math.max(byIp.retryAfterSec, byEmail.retryAfterSec)) };
  const user = await db.user.findUnique({ where: { email: parsed.data.email } });
  // Always run bcrypt to keep timing similar whether or not the account exists.
  const ok = await verifyPassword(parsed.data.password, user?.passwordHash ?? "$2a$12$invalidinvalidinvalidinvalidinvalidinvalidinvalidinv");
  if (!user || !ok) return { message: "Incorrect email or password." };
  await db.session.deleteMany({ where: { userId: user.id, expiresAt: { lt: new Date() } } });
  await createSession(user.id);
  const next = fd.get("next");
  redirect(typeof next === "string" && next ? safeNext(next) : user.role === "ADMIN" ? "/admin" : "/account");
}

export async function logoutAction() {
  await destroySession();
  redirect("/");
}

export async function resetPasswordAction(_: FormState, fd: FormData): Promise<FormState> {
  const parsed = resetPasswordSchema.safeParse(formObject(fd));
  if (!parsed.success) return { errors: fieldErrors(parsed.error) };
  const record = await db.passwordResetToken.findUnique({ where: { id: hashToken(parsed.data.token) } });
  if (!record || record.usedAt || record.expiresAt < new Date()) {
    return { message: "This reset link is invalid or has expired. Please request a new one." };
  }
  await db.$transaction([
    db.user.update({ where: { id: record.userId }, data: { passwordHash: await hashPassword(parsed.data.password) } }),
    db.passwordResetToken.update({ where: { id: record.id }, data: { usedAt: new Date() } }),
    db.session.deleteMany({ where: { userId: record.userId } }),
  ]);
  return { ok: true, message: "Your password has been reset. You can now sign in." };
}

