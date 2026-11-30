import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/session";
import { firstParam } from "@/lib/utils";
import { AuthCard } from "@/components/forms/auth-card";
import { LoginForm } from "@/components/forms/auth-forms";

export const metadata: Metadata = { title: "Sign in" };

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const next = firstParam((await searchParams).next);
  if (await getCurrentUser()) redirect(next?.startsWith("/") ? next : "/account");
  return (
    <AuthCard
      title="Sign in"
      subtitle="Access your orders, addresses and trade account."
      footer={
        <>
          New here?{" "}
          <Link href={`/register${next ? `?next=${encodeURIComponent(next)}` : ""}`} className="font-medium text-accent hover:underline">
            Create an account
          </Link>
        </>
      }
    >
      <LoginForm next={next} />
    </AuthCard>
  );
}
