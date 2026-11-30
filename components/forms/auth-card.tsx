import { BadgeCheck, ShieldCheck, Truck } from "lucide-react";
import { getSettings } from "@/lib/settings";
import { Logo } from "@/components/layout/logo";

const POINTS = [
  { icon: ShieldCheck, title: "Secure account", text: "Encrypted sign-in and protected order history." },
  { icon: Truck, title: "Track every order", text: "Follow verification, payment and dispatch in one place." },
  { icon: BadgeCheck, title: "Trade pricing", text: "Approved businesses see wholesale prices automatically." },
];

export async function AuthCard({ title, subtitle, children, footer }: { title: string; subtitle?: string; children: React.ReactNode; footer?: React.ReactNode }) {
  const settings = await getSettings();
  return (
    <div className="px-4 py-8 sm:py-14">
      <div className="mx-auto grid w-full max-w-md overflow-hidden rounded-lg border bg-card shadow-sm lg:max-w-5xl lg:grid-cols-[1fr_1.1fr]">
        <aside className="relative hidden flex-col justify-between overflow-hidden bg-[#0b0b10] p-10 text-white lg:flex">
          <div aria-hidden className="pointer-events-none absolute -right-24 -top-24 size-72 rounded-full bg-accent/25 blur-3xl" />
          <div aria-hidden className="pointer-events-none absolute -bottom-32 -left-20 size-72 rounded-full bg-accent/10 blur-3xl" />
          <div className="relative">
            <Logo name={settings.storeName} inverted />
            <h2 className="mt-10 font-serif text-3xl font-semibold leading-tight">Professional culinary supply, made simple.</h2>
            <p className="mt-3 text-sm leading-relaxed text-white/60">Sign in to reorder quickly, manage delivery addresses and follow your orders.</p>
          </div>
          <ul className="relative mt-10 space-y-5">
            {POINTS.map(({ icon: Icon, title: t, text }) => (
              <li key={t} className="flex gap-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-white/10">
                  <Icon className="size-[18px] text-[#b3a8f7]" aria-hidden />
                </span>
                <span>
                  <span className="block text-sm font-semibold">{t}</span>
                  <span className="block text-xs leading-relaxed text-white/55">{text}</span>
                </span>
              </li>
            ))}
          </ul>
        </aside>
        <div className="p-5 py-7 min-[380px]:p-7 sm:p-10">
          <h1 className="font-serif text-[1.75rem] font-bold leading-tight sm:text-3xl">{title}</h1>
          {subtitle && <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{subtitle}</p>}
          <div className="mt-7">{children}</div>
          {footer && <div className="mt-7 border-t pt-5 text-center text-sm text-muted-foreground">{footer}</div>}
        </div>
      </div>
    </div>
  );
}
