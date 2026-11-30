import type { Metadata } from "next";
import Link from "next/link";
import { firstParam } from "@/lib/utils";
import { AuthCard } from "@/components/forms/auth-card";
import { ResetPasswordForm } from "@/components/forms/auth-forms";

export const metadata: Metadata = { title: "Reset password" };

export default async function ResetPasswordPage({ searchParams }: PageProps<"/reset-password">) {
  const token = firstParam((await searchParams).token);
  return (
    <AuthCard title="Choose a new password">
      {token ? (
        <ResetPasswordForm token={token} />
      ) : (
        <p className="text-sm text-muted-foreground">
          This link is missing its reset token.{" "}
          <Link href="/forgot-password" className="text-accent hover:underline">
            Ask us for a new link
          </Link>
          .
        </p>
      )}
    </AuthCard>
  );
}
