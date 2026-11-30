import type { Metadata } from "next";
import Link from "next/link";
import { getSettings } from "@/lib/settings";
import { whatsappLink } from "@/lib/whatsapp";
import { AuthCard } from "@/components/forms/auth-card";
import { WhatsAppIcon } from "@/components/layout/whatsapp-button";

export const metadata: Metadata = { title: "Forgot password" };

export default async function ForgotPasswordPage() {
  const settings = await getSettings();
  const href = whatsappLink(settings.whatsappNumber, `Hi ${settings.storeName}, I've forgotten my password. My account email is: `);
  return (
    <AuthCard
      title="Forgot your password?"
      subtitle="Our team will send you a secure link to choose a new password."
      footer={
        <Link href="/login" className="font-medium text-accent hover:underline">
          Back to sign in
        </Link>
      }
    >
      <div className="space-y-4 text-sm">
        <p className="text-muted-foreground">
          Message us with the email address on your account. After we confirm it&apos;s you, we&apos;ll send you a one-time reset link that is valid for one hour.
        </p>
        {href ? (
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="flex h-11 w-full items-center justify-center gap-2 rounded bg-[#25D366] font-medium text-white hover:bg-[#1fb857]"
          >
            <WhatsAppIcon className="size-5" /> Message us on WhatsApp
          </a>
        ) : (
          <Link href="/contact" className="font-medium text-accent hover:underline">
            Contact us
          </Link>
        )}
      </div>
    </AuthCard>
  );
}
