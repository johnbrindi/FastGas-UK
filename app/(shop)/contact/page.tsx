import type { Metadata } from "next";
import { Mail, Phone } from "lucide-react";
import { getCurrentUser } from "@/lib/auth/session";
import { getSettings } from "@/lib/settings";
import { whatsappLink } from "@/lib/whatsapp";
import { WhatsAppIcon } from "@/components/layout/whatsapp-button";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { ContactForm } from "@/components/forms/public-forms";

export const metadata: Metadata = { title: "Contact us" };

export default async function ContactPage() {
  const [user, settings] = await Promise.all([getCurrentUser(), getSettings()]);
  const whatsapp = whatsappLink(settings.whatsappNumber, `Hi ${settings.storeName}, I have a question.`);
  const email = settings.supportEmail.endsWith("@example.com") ? "" : settings.supportEmail;
  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Contact" }]} />
      <h1 className="font-serif text-4xl font-bold">Contact us</h1>
      <p className="mt-2 text-muted-foreground">Questions about an order, a product or a trade account? We&apos;re here to help.</p>
      <div className="mt-8 grid gap-8 lg:grid-cols-3">
        <div className="rounded-md border bg-card p-5 lg:col-span-2">
          <ContactForm defaults={{ name: user?.name, email: user?.email }} />
        </div>
        <aside className="space-y-4 text-sm">
          {whatsapp && (
            <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 rounded-md border bg-card p-4 hover:border-accent">
              <WhatsAppIcon className="size-5 text-[#128C7E]" />
              <span>
                <span className="block font-medium">Chat on WhatsApp</span>
                <span className="text-muted-foreground">{settings.whatsappNumber}</span>
              </span>
            </a>
          )}
          {email && (
            <a href={`mailto:${email}`} className="flex items-center gap-3 rounded-md border bg-card p-4 hover:border-accent">
              <Mail className="size-5 text-accent" aria-hidden /> {email}
            </a>
          )}
          {settings.supportPhone && (
            <a href={`tel:${settings.supportPhone}`} className="flex items-center gap-3 rounded-md border bg-card p-4 hover:border-accent">
              <Phone className="size-5 text-accent" aria-hidden /> {settings.supportPhone}
            </a>
          )}
          <p className="text-xs leading-relaxed text-muted-foreground">
            We never sell to under-18s and will not respond to enquiries about non-culinary use of our products.
          </p>
        </aside>
      </div>
    </div>
  );
}
