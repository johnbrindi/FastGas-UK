import "server-only";
import Stripe from "stripe";

let client: Stripe | null = null;

export function stripeConfigured(): boolean {
  return !!process.env.STRIPE_SECRET_KEY;
}

export function getStripe(): Stripe {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) throw new Error("Stripe is not configured. Set STRIPE_SECRET_KEY (use a test-mode key until you go live).");
  if (process.env.NODE_ENV !== "production" && !key.startsWith("sk_test_")) {
    throw new Error("Refusing to use a live Stripe key outside production. Use an sk_test_ key for development.");
  }
  client ??= new Stripe(key);
  return client;
}
