"use client";

import { StatefulForm, useFormActionState } from "@/components/ui/stateful-form";
import {useState} from "react";
import { changePasswordAction, saveAddressAction, updateProfileAction } from "@/app/actions/account";
import { Checkbox, Field, FormMessage, Input, Select } from "@/components/ui/form";
import { PasswordInput } from "@/components/ui/password-input";
import { Button } from "@/components/ui/button";
import { SubmitButton } from "@/components/ui/submit-button";
import { COUNTRY_NAMES } from "@/lib/utils";
import type { FormState } from "@/lib/validation";

export function ProfileForm({ user }: { user: { name: string; email: string; phone: string; companyName: string; dateOfBirth: string | null } }) {
  const [state, onSubmit, pending] = useFormActionState<FormState>(updateProfileAction, {});
  return (
    <StatefulForm onSubmit={onSubmit} pending={pending} className="grid gap-4 sm:grid-cols-2" noValidate>
      <div className="sm:col-span-2">
        <FormMessage ok={state.ok} message={state.message} />
      </div>
      <Field label="Full name" name="name" error={state.errors?.name}>
        <Input id="name" name="name" defaultValue={user.name} />
      </Field>
      <Field label="Email" name="email" hint="Contact us to change your email.">
        <Input id="email" value={user.email} disabled readOnly />
      </Field>
      <Field label="Phone" name="phone" error={state.errors?.phone}>
        <Input id="phone" name="phone" type="tel" defaultValue={user.phone} />
      </Field>
      <Field label="Company (optional)" name="companyName" error={state.errors?.companyName}>
        <Input id="companyName" name="companyName" defaultValue={user.companyName} />
      </Field>
      <Field label="Date of birth" name="dateOfBirth" error={state.errors?.dateOfBirth} hint={user.dateOfBirth ? "Contact us if this is incorrect." : "Required before you can order."}>
        <Input id="dateOfBirth" name="dateOfBirth" type="date" defaultValue={user.dateOfBirth ?? ""} disabled={!!user.dateOfBirth} />
      </Field>
      <div className="flex items-end">
        <SubmitButton pendingText="Saving…">Save profile</SubmitButton>
      </div>
    </StatefulForm>
  );
}

export function ChangePasswordForm() {
  const [state, onSubmit, pending] = useFormActionState<FormState>(changePasswordAction, {});
  return (
    <StatefulForm onSubmit={onSubmit} pending={pending} className="grid gap-4 sm:grid-cols-3" noValidate>
      <div className="sm:col-span-3">
        <FormMessage ok={state.ok} message={state.message} />
      </div>
      <Field label="Current password" name="currentPassword" error={state.errors?.currentPassword}>
        <PasswordInput id="currentPassword" name="currentPassword" autoComplete="current-password" />
      </Field>
      <Field label="New password" name="password" error={state.errors?.password}>
        <PasswordInput id="password" name="password" autoComplete="new-password" />
      </Field>
      <Field label="Confirm new password" name="confirmPassword" error={state.errors?.confirmPassword}>
        <PasswordInput id="confirmPassword" name="confirmPassword" autoComplete="new-password" />
      </Field>
      <div>
        <SubmitButton pendingText="Saving…">Change password</SubmitButton>
      </div>
    </StatefulForm>
  );
}

export type AddressData = {
  id: string;
  label: string | null;
  fullName: string;
  line1: string;
  line2: string | null;
  city: string;
  region: string | null;
  postalCode: string;
  country: string;
  phone: string | null;
  isDefault: boolean;
};

export function AddressForm({ address, onDone }: { address?: AddressData; onDone?: () => void }) {
  const [state, onSubmit, pending] = useFormActionState<FormState>(async (prev, fd) => {
    const res = await saveAddressAction(prev, fd);
    if (res.ok) onDone?.();
    return res;
  }, {});
  const e = state.errors ?? {};
  return (
    <StatefulForm onSubmit={onSubmit} pending={pending} className="grid gap-4 sm:grid-cols-2" noValidate>
      <input type="hidden" name="id" value={address?.id ?? ""} />
      <div className="sm:col-span-2">
        <FormMessage ok={state.ok} message={state.message} />
      </div>
      <Field label="Label (optional)" name="label" error={e.label}>
        <Input id="label" name="label" placeholder="e.g. Restaurant, Home" defaultValue={address?.label ?? ""} />
      </Field>
      <Field label="Full name" name="fullName" error={e.fullName}>
        <Input id="fullName" name="fullName" defaultValue={address?.fullName} />
      </Field>
      <Field label="Address line 1" name="line1" error={e.line1}>
        <Input id="line1" name="line1" defaultValue={address?.line1} />
      </Field>
      <Field label="Address line 2" name="line2" error={e.line2}>
        <Input id="line2" name="line2" defaultValue={address?.line2 ?? ""} />
      </Field>
      <Field label="Town / city" name="city" error={e.city}>
        <Input id="city" name="city" defaultValue={address?.city} />
      </Field>
      <Field label="County / region" name="region" error={e.region}>
        <Input id="region" name="region" defaultValue={address?.region ?? ""} />
      </Field>
      <Field label="Postcode" name="postalCode" error={e.postalCode}>
        <Input id="postalCode" name="postalCode" defaultValue={address?.postalCode} />
      </Field>
      <Field label="Country" name="country" error={e.country}>
        <Select id="country" name="country" defaultValue={address?.country ?? "GB"}>
          {Object.entries(COUNTRY_NAMES).map(([code, name]) => (
            <option key={code} value={code}>
              {name}
            </option>
          ))}
        </Select>
      </Field>
      <Field label="Phone" name="phone" error={e.phone}>
        <Input id="phone" name="phone" type="tel" defaultValue={address?.phone ?? ""} />
      </Field>
      <div className="flex items-end">
        <Checkbox name="isDefault" label="Set as default address" defaultChecked={address?.isDefault} />
      </div>
      <div className="flex gap-2 sm:col-span-2">
        <SubmitButton pendingText="Saving…">{address ? "Save address" : "Add address"}</SubmitButton>
        {onDone && (
          <Button type="button" variant="ghost" onClick={onDone}>
            Cancel
          </Button>
        )}
      </div>
    </StatefulForm>
  );
}

export function AddressEditor({ address }: { address: AddressData }) {
  const [editing, setEditing] = useState(false);
  if (!editing)
    return (
      <Button variant="outline" size="sm" onClick={() => setEditing(true)}>
        Edit
      </Button>
    );
  return (
    <div className="mt-4 w-full rounded-md border bg-background p-4">
      <AddressForm address={address} onDone={() => setEditing(false)} />
    </div>
  );
}

export function NewAddress() {
  const [open, setOpen] = useState(false);
  if (!open) return <Button onClick={() => setOpen(true)}>Add a new address</Button>;
  return (
    <div className="rounded-md border bg-card p-5">
      <h3 className="mb-4 font-semibold">New address</h3>
      <AddressForm onDone={() => setOpen(false)} />
    </div>
  );
}
