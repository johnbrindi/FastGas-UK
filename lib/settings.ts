import "server-only";
import { cache } from "react";
import { db } from "./db";

export type SiteSettings = {
  storeName: string;
  currency: string;
  /** ISO country codes the store will deliver to. Checkout is blocked elsewhere. */
  allowedCountries: string[];
  shippingFlat: number; // minor units
  freeShippingThreshold: number; // minor units, 0 disables
  wholesaleShippingFlat: number;
  /** When true, orders containing age-restricted products wait for staff age/ID verification before payment. */
  requireIdVerification: boolean;
  minimumAge: number;
  supportEmail: string;
  supportPhone: string;
  /** WhatsApp contact number shown as the chat button across the shop. Empty hides it. */
  whatsappNumber: string;
  instagramUrl: string;
  xUrl: string;
  /** Real customer reviews entered by staff. The homepage section is hidden while empty. */
  testimonials: { name: string; location: string; quote: string }[];
  bankTransferDetails: string;
};

export const DEFAULT_SETTINGS: SiteSettings = {
  storeName: "sellingGas CM",
  currency: "GBP",
  allowedCountries: ["GB"],
  shippingFlat: 695,
  freeShippingThreshold: 15000,
  wholesaleShippingFlat: 4500,
  requireIdVerification: true,
  minimumAge: 18,
  supportEmail: "",
  supportPhone: "",
  whatsappNumber: "+44 7343 053226",
  instagramUrl: "",
  xUrl: "",
  testimonials: [],
  bankTransferDetails: "Bank details will be provided by our team once your order is approved.",
};

export const getSettings = cache(async (): Promise<SiteSettings> => {
  const rows = await db.siteSetting.findMany();
  const merged: Record<string, unknown> = { ...DEFAULT_SETTINGS };
  for (const row of rows) {
    if (row.key in DEFAULT_SETTINGS) merged[row.key] = row.value;
  }
  return merged as SiteSettings;
});
