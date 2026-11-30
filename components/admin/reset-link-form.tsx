"use client";

import { useState } from "react";
import { createResetLinkAction } from "@/app/actions/admin";
import { StatefulForm, useFormActionState } from "@/components/ui/stateful-form";
import { SubmitButton } from "@/components/ui/submit-button";
import { Button } from "@/components/ui/button";
import { FormMessage } from "@/components/ui/form";

export function ResetLinkForm({ userId }: { userId: string }) {
  const [state, onSubmit, pending] = useFormActionState(createResetLinkAction, {});
  const [copied, setCopied] = useState(false);
  const link = state.ok ? state.message : undefined;
  return (
    <StatefulForm onSubmit={onSubmit} pending={pending} className="space-y-3">
      <input type="hidden" name="userId" value={userId} />
      {!state.ok && <FormMessage message={state.message} />}
      {link && (
        <div className="space-y-2">
          <input readOnly value={link} onFocus={(e) => e.currentTarget.select()} className="w-full rounded border bg-background px-2 py-1.5 font-mono text-xs" aria-label="Reset link" />
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={async () => {
              await navigator.clipboard.writeText(link);
              setCopied(true);
            }}
          >
            {copied ? "Copied" : "Copy link"}
          </Button>
          <p className="text-xs text-muted-foreground">Valid for 1 hour and can be used once. Only send it after confirming you&apos;re talking to the account holder.</p>
        </div>
      )}
      <SubmitButton size="sm" variant="outline" pendingText="Creating…">
        {link ? "Create a new link" : "Create password reset link"}
      </SubmitButton>
    </StatefulForm>
  );
}
