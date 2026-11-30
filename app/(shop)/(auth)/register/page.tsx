import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/session";
import { getSettings } from "@/lib/settings";
import { firstParam } from "@/lib/utils";
import { AuthCard } from "@/components/forms/auth-card";
import { RegisterForm } from "@/components/forms/auth-forms";

export const metadata: Metadata = { title: "Create an account" };

export default async function RegisterPage({ searchParams }: PageProps<"/register">) {
  const next = firstParam((await searchParams).next);
  if (await getCurrentUser()) redirect("/account");
  const settings = await getSettings();
  return (
    <AuthCard
      title="Create an account"
      subtitle={`Accounts are for adults (${settings.minimumAge}+) buying for culinary or catering use.`}
      footer={
        <>
          Already registered?{" "}
          <Link href={`/login${next ? `?next=${encodeURIComponent(next)}` : ""}`} className="font-medium text-accent hover:underline">
            Sign in
          </Link>
        </>
      }
    >
      <RegisterForm next={next} minimumAge={settings.minimumAge} />
    </AuthCard>
  );
}
