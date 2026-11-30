"use client";

import { StatefulForm, useFormActionState } from "@/components/ui/stateful-form";
import Link from "next/link";

import { loginAction, registerAction, resetPasswordAction } from "@/app/actions/auth";
import { Checkbox, Field, FieldError, FormMessage, Input, Label } from "@/components/ui/form";
import { PasswordInput } from "@/components/ui/password-input";
import { SubmitButton } from "@/components/ui/submit-button";
import type { FormState } from "@/lib/validation";

const initial: FormState = {};

export function LoginForm({ next }: { next?: string }) {
  const [state, onSubmit, pending] = useFormActionState(loginAction, initial);
  return (
    <StatefulForm onSubmit={onSubmit} pending={pending} className="space-y-5" noValidate>
      <input type="hidden" name="next" value={next ?? ""} />
      <FormMessage message={state.message} />
      <Field label="Email" name="email" error={state.errors?.email}>
        <Input id="email" name="email" type="email" inputMode="email" autoComplete="email" autoCapitalize="none" placeholder="you@company.com" aria-invalid={!!state.errors?.email || undefined} required />
      </Field>
      <div>
        <div className="mb-1.5 flex items-baseline justify-between gap-3">
          <Label htmlFor="password" className="mb-0">
            Password
          </Label>
          <Link href="/forgot-password" className="text-xs font-medium text-accent hover:underline">
            Forgot password?
          </Link>
        </div>
        <PasswordInput id="password" name="password" autoComplete="current-password" placeholder="Enter your password" aria-invalid={!!state.errors?.password || undefined} required />
        <FieldError message={state.errors?.password} />
      </div>
      <SubmitButton className="h-12 w-full text-base" size="lg" pendingText="Signing in…">
        Sign in
      </SubmitButton>
    </StatefulForm>
  );
}

export function RegisterForm({ next, minimumAge }: { next?: string; minimumAge: number }) {
  const [state, onSubmit, pending] = useFormActionState(registerAction, initial);
  const maxDob = new Date();
  maxDob.setFullYear(maxDob.getFullYear() - minimumAge);
  return (
    <StatefulForm onSubmit={onSubmit} pending={pending} className="space-y-4" noValidate>
      <input type="hidden" name="next" value={next ?? ""} />
      <FormMessage message={state.message} />
      <Field label="Full name" name="name" error={state.errors?.name}>
        <Input id="name" name="name" autoComplete="name" required />
      </Field>
      <Field label="Email" name="email" error={state.errors?.email}>
        <Input id="email" name="email" type="email" inputMode="email" autoComplete="email" autoCapitalize="none" placeholder="you@company.com" required />
      </Field>
      <Field label="Date of birth" name="dateOfBirth" error={state.errors?.dateOfBirth} hint={`You must be ${minimumAge} or over. We verify age before dispatching restricted products.`}>
        <Input id="dateOfBirth" name="dateOfBirth" type="date" max={maxDob.toISOString().slice(0, 10)} required />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Password" name="password" error={state.errors?.password} hint="8+ characters, with a letter and a number.">
          <PasswordInput id="password" name="password" autoComplete="new-password" required />
        </Field>
        <Field label="Confirm password" name="confirmPassword" error={state.errors?.confirmPassword}>
          <PasswordInput id="confirmPassword" name="confirmPassword" autoComplete="new-password" required />
        </Field>
      </div>
      <Checkbox
        name="acceptTerms"
        error={state.errors?.acceptTerms}
        label={
          <>
            I am {minimumAge}+ and accept the{" "}
            <Link href="/pages/terms" className="text-accent underline" target="_blank">
              Terms
            </Link>{" "}
            and{" "}
            <Link href="/pages/age-policy" className="text-accent underline" target="_blank">
              Age Policy
            </Link>
            .
          </>
        }
      />
      <SubmitButton className="h-12 w-full text-base" size="lg" pendingText="Creating account…">
        Create account
      </SubmitButton>
    </StatefulForm>
  );
}

export function ResetPasswordForm({ token }: { token: string }) {
  const [state, onSubmit, pending] = useFormActionState(resetPasswordAction, initial);
  if (state.ok) {
    return (
      <div className="space-y-4">
        <FormMessage ok message={state.message} />
        <Link href="/login" className="block text-center text-sm font-medium text-accent hover:underline">
          Go to sign in
        </Link>
      </div>
    );
  }
  return (
    <StatefulForm onSubmit={onSubmit} pending={pending} className="space-y-4" noValidate>
      <input type="hidden" name="token" value={token} />
      <FormMessage message={state.message} />
      <Field label="New password" name="password" error={state.errors?.password}>
        <PasswordInput id="password" name="password" autoComplete="new-password" required />
      </Field>
      <Field label="Confirm new password" name="confirmPassword" error={state.errors?.confirmPassword}>
        <PasswordInput id="confirmPassword" name="confirmPassword" autoComplete="new-password" required />
      </Field>
      <SubmitButton className="h-12 w-full text-base" size="lg" pendingText="Saving…">
        Reset password
      </SubmitButton>
    </StatefulForm>
  );
}
