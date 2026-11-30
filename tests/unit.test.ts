import { test } from "node:test";
import assert from "node:assert/strict";
import { formatMoney, toMajor, toMinor } from "../lib/money";
import { ageOn, slugify } from "../lib/utils";
import { checkoutSchema, registerSchema, wholesaleApplicationSchema } from "../lib/validation";

test("money: parsing and formatting minor units", () => {
  assert.equal(toMinor("12.50"), 1250);
  assert.equal(toMinor("0.1"), 10);
  assert.equal(toMinor(""), null);
  assert.equal(toMinor("-5"), null);
  assert.equal(toMinor("abc"), null);
  assert.equal(toMajor(1999), "19.99");
  assert.equal(formatMoney(123456, "GBP"), "£1,234.56");
});

test("ageOn handles birthdays correctly", () => {
  const at = new Date("2026-11-30T12:00:00Z");
  assert.equal(ageOn(new Date("2008-11-30T00:00:00Z"), at), 18);
  assert.equal(ageOn(new Date("2008-12-01T00:00:00Z"), at), 17);
  assert.equal(ageOn(new Date("1990-01-01T00:00:00Z"), at), 36);
});

test("slugify produces URL-safe slugs", () => {
  assert.equal(slugify("Crème Whipper 1L — Matte Black!"), "creme-whipper-1l-matte-black");
});

test("registration requires terms, matching passwords and a strong password", () => {
  const base = { name: "Jo Bloggs", email: "JO@Example.com", password: "abc12345", confirmPassword: "abc12345", dateOfBirth: "1990-01-01", acceptTerms: true };
  const ok = registerSchema.safeParse(base);
  assert.ok(ok.success);
  assert.equal(ok.data.email, "jo@example.com");
  assert.equal(registerSchema.safeParse({ ...base, acceptTerms: false }).success, false);
  assert.equal(registerSchema.safeParse({ ...base, confirmPassword: "nope12345" }).success, false);
  assert.equal(registerSchema.safeParse({ ...base, password: "short1", confirmPassword: "short1" }).success, false);
});

test("checkout requires all three eligibility declarations", () => {
  const base = {
    email: "a@b.co", phone: "07700900123", fullName: "Jo Bloggs", line1: "1 Street", city: "London", postalCode: "SW1A 1AA", country: "gb",
    paymentMethod: "BANK_TRANSFER", cart: "[{}]", confirmAge: true, confirmCulinaryUse: true, confirmNoMisuse: true,
  };
  const ok = checkoutSchema.safeParse(base);
  assert.ok(ok.success);
  assert.equal(ok.data.country, "GB");
  for (const k of ["confirmAge", "confirmCulinaryUse", "confirmNoMisuse"]) {
    assert.equal(checkoutSchema.safeParse({ ...base, [k]: false }).success, false, `${k} should be required`);
  }
});

test("wholesale application requires business confirmation", () => {
  const base = { companyName: "Bistro Ltd", businessType: "Restaurant", contactName: "Jo", email: "jo@b.co", phone: "07700900123", addressLine: "1 Street", city: "London", postalCode: "SW1", country: "GB", confirmBusiness: true };
  assert.ok(wholesaleApplicationSchema.safeParse(base).success);
  assert.equal(wholesaleApplicationSchema.safeParse({ ...base, confirmBusiness: false }).success, false);
});
