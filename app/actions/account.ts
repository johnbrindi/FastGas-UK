"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { hashPassword, verifyPassword } from "@/lib/auth/password";
import { getCurrentUser } from "@/lib/auth/session";
import { logComplianceEvent, meetsMinimumAge } from "@/lib/compliance";
import { getSettings } from "@/lib/settings";
import { addressSchema, changePasswordSchema, fieldErrors, formObject, profileSchema, type FormState } from "@/lib/validation";

async function me() {
  const user = await getCurrentUser();
  if (!user) throw new Error("Not signed in");
  return user;
}

export async function updateProfileAction(_: FormState, fd: FormData): Promise<FormState> {
  const user = await me();
  const parsed = profileSchema.safeParse(formObject(fd));
  if (!parsed.success) return { errors: fieldErrors(parsed.error) };
  const data: { name: string; phone: string | null; companyName: string | null; dateOfBirth?: Date } = {
    name: parsed.data.name,
    phone: parsed.data.phone ?? null,
    companyName: parsed.data.companyName ?? null,
  };
  // Date of birth can be added once (e.g. for accounts created by staff) but not changed by the customer afterwards.
  const dobRaw = String(fd.get("dateOfBirth") ?? "");
  if (!user.dateOfBirth && dobRaw) {
    const dob = new Date(`${dobRaw}T00:00:00Z`);
    const settings = await getSettings();
    if (Number.isNaN(dob.getTime()) || !meetsMinimumAge(dob, settings.minimumAge)) {
      return { errors: { dateOfBirth: `You must be ${settings.minimumAge} or over.` } };
    }
    data.dateOfBirth = dob;
    await logComplianceEvent({ type: "AGE_DECLARED", userId: user.id, detail: { dateOfBirth: dobRaw, source: "profile" } });
  }
  await db.user.update({ where: { id: user.id }, data });
  revalidatePath("/account");
  return { ok: true, message: "Profile updated." };
}

export async function changePasswordAction(_: FormState, fd: FormData): Promise<FormState> {
  const user = await me();
  const parsed = changePasswordSchema.safeParse(formObject(fd));
  if (!parsed.success) return { errors: fieldErrors(parsed.error) };
  const record = await db.user.findUniqueOrThrow({ where: { id: user.id } });
  if (!(await verifyPassword(parsed.data.currentPassword, record.passwordHash))) {
    return { errors: { currentPassword: "Your current password is incorrect." } };
  }
  await db.user.update({ where: { id: user.id }, data: { passwordHash: await hashPassword(parsed.data.password) } });
  return { ok: true, message: "Password changed." };
}

export async function saveAddressAction(_: FormState, fd: FormData): Promise<FormState> {
  const user = await me();
  const parsed = addressSchema.safeParse(formObject(fd, ["isDefault"]));
  if (!parsed.success) return { errors: fieldErrors(parsed.error) };
  const id = String(fd.get("id") ?? "");
  const { isDefault, ...data } = parsed.data;
  await db.$transaction(async (tx) => {
    if (isDefault) await tx.address.updateMany({ where: { userId: user.id }, data: { isDefault: false } });
    if (id) {
      const res = await tx.address.updateMany({ where: { id, userId: user.id }, data: { ...data, isDefault: !!isDefault } });
      if (res.count !== 1) throw new Error("Address not found");
    } else {
      const count = await tx.address.count({ where: { userId: user.id } });
      await tx.address.create({ data: { ...data, userId: user.id, isDefault: !!isDefault || count === 0 } });
    }
  });
  revalidatePath("/account/addresses");
  return { ok: true, message: id ? "Address updated." : "Address added." };
}

export async function deleteAddressAction(fd: FormData) {
  const user = await me();
  await db.address.deleteMany({ where: { id: String(fd.get("id") ?? ""), userId: user.id } });
  revalidatePath("/account/addresses");
}

export async function setDefaultAddressAction(fd: FormData) {
  const user = await me();
  const id = String(fd.get("id") ?? "");
  await db.$transaction([
    db.address.updateMany({ where: { userId: user.id }, data: { isDefault: false } }),
    db.address.updateMany({ where: { id, userId: user.id }, data: { isDefault: true } }),
  ]);
  revalidatePath("/account/addresses");
}
