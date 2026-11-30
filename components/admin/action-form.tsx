"use client";

import { StatefulForm, useFormActionState } from "@/components/ui/stateful-form";
import {createContext, useContext, useEffect, useRef} from "react";
import { FieldError, FormMessage, Label } from "@/components/ui/form";
import type { FormState } from "@/lib/validation";

const ErrorsContext = createContext<Record<string, string>>({});

/** Wraps a server action with pending/validation state; nested <AdminField>s pick up their errors. */
export function ActionForm({
  action,
  children,
  className,
  resetOnSuccess,
}: {
  action: (state: FormState, fd: FormData) => Promise<FormState>;
  children: React.ReactNode;
  className?: string;
  resetOnSuccess?: boolean;
}) {
  const [state, onSubmit, pending] = useFormActionState(action, {});
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state.ok && resetOnSuccess) ref.current?.reset();
  }, [state, resetOnSuccess]);
  return (
    <StatefulForm ref={ref} onSubmit={onSubmit} pending={pending} className={className} noValidate>
      {state.message && (
        <div className="mb-4">
          <FormMessage ok={state.ok} message={state.message} />
        </div>
      )}
      <ErrorsContext.Provider value={state.errors ?? {}}>{children}</ErrorsContext.Provider>
    </StatefulForm>
  );
}

export function AdminField({ name, label, children, hint, className }: { name: string; label: string; children: React.ReactNode; hint?: string; className?: string }) {
  const errors = useContext(ErrorsContext);
  return (
    <div className={className}>
      <Label htmlFor={name}>{label}</Label>
      {children}
      {hint && !errors[name] && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
      <FieldError message={errors[name]} />
    </div>
  );
}
