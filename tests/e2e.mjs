/**
 * End-to-end browser test against a running server.
 *
 *   BASE_URL=http://localhost:3000 ADMIN_EMAIL=... ADMIN_PASSWORD=... CHROME_PATH=/usr/bin/chromium node tests/e2e.mjs
 *
 * Creates a uniquely-named test customer + order + product, and removes them (restoring stock) at the end.
 */
import { chromium } from "playwright-core";
import { PrismaClient } from "@prisma/client";
import { mkdirSync } from "node:fs";

const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const ADMIN_EMAIL = process.env.ADMIN_EMAIL;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;
const SHOTS = process.env.SHOT_DIR ?? "test-results";
mkdirSync(SHOTS, { recursive: true });

const stamp = Date.now();
const customer = { name: "E2E Tester", email: `e2e+${stamp}@example.com`, password: "Test12345!" };
const TIMEOUT = 90_000;
const results = [];
const consoleErrors = [];

async function step(name, fn) {
  const t = Date.now();
  try {
    await fn();
    results.push({ name, ok: true, ms: Date.now() - t });
    console.log(`✔ ${name} (${((Date.now() - t) / 1000).toFixed(1)}s)`);
  } catch (e) {
    results.push({ name, ok: false, error: e.message });
    console.log(`✘ ${name}\n    ${e.message.split("\n")[0]}`);
  }
}
function assert(cond, msg) {
  if (!cond) throw new Error(msg);
}

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH ?? "/usr/bin/chromium", args: ["--no-sandbox"] });
const ctx = await browser.newContext({ viewport: { width: 1366, height: 900 } });
ctx.setDefaultTimeout(TIMEOUT);
ctx.setDefaultNavigationTimeout(TIMEOUT);
const page = await ctx.newPage();
page.on("console", (m) => m.type() === "error" && consoleErrors.push(`${page.url()} :: ${m.text()}`));
page.on("pageerror", (e) => consoleErrors.push(`${page.url()} :: ${e.message}`));
const go = (path) => page.goto(BASE + path, { waitUntil: "networkidle" });
page.on("dialog", (d) => d.accept()); // confirm() prompts in admin
async function waitEnabled(locator) {
  await locator.waitFor({ state: "visible" });
  for (let i = 0; i < 180 && !(await locator.isEnabled()); i++) await page.waitForTimeout(500);
}

await step("Homepage renders with header, hero, featured products and footer", async () => {
  await go("/");
  await page.getByRole("button", { name: "I am 18 or over" }).click();
  assert(await page.locator("h1").first().isVisible(), "no hero heading");
  assert((await page.locator("article").count()) >= 4, "featured products missing");
  assert((await page.locator('[aria-roledescription="carousel"]').count()) >= 3, "category carousels missing");
  assert(await page.getByText("Strictly 18+.").first().isVisible(), "safety notice missing");
  await page.screenshot({ path: `${SHOTS}/desktop-home.png`, fullPage: true });
});

await step("Category dropdown navigation", async () => {
  await page.getByRole("link", { name: /Categories/ }).first().hover();
  await page.getByRole("link", { name: /Cream Whippers/ }).first().click();
  await page.waitForURL(/category=cream-whippers/);
  await page.getByRole("heading", { level: 1, name: "Cream Whippers" }).waitFor();
  const names = await page.locator("article h3").allTextContents();
  assert(names.length > 0 && names.every((n) => /Whipper/i.test(n)), `unexpected products: ${names.join(", ")}`);
});

await step("Product search", async () => {
  await go("/products?q=regulator");
  const names = await page.locator("article h3").allTextContents();
  assert(names.length >= 1 && names.some((n) => /Regulator/i.test(n)), `search results: ${names}`);
});

await step("Price filter + sort low→high return correct order", async () => {
  await go("/products?min=10&max=50&sort=price-asc");
  const prices = (await page.locator("article").allInnerTexts()).map((t) => {
    const m = [...t.matchAll(/£([\d,]+\.\d{2})/g)].map((x) => Number(x[1].replace(/,/g, "")));
    return m[0];
  });
  assert(prices.length > 0, "no results");
  assert(prices.every((p) => p >= 10 && p <= 50), `out of range: ${prices}`);
  assert(prices.every((p, i) => i === 0 || p >= prices[i - 1]), `not sorted: ${prices}`);
});

await step("Availability + wholesale filters via sidebar", async () => {
  await go("/products");
  const total = Number((await page.locator("text=/\\d+ products/").first().innerText()).match(/\d+/)[0]);
  await page.getByLabel("Wholesale Available").click();
  assert(await page.getByLabel("Wholesale Available").isChecked(), "checkbox did not reflect the new state immediately");
  await page.waitForURL(/wholesale=1/);
  await page.waitForLoadState("networkidle");
  const filtered = Number((await page.locator("text=/\\d+ products/").first().innerText()).match(/\d+/)[0]);
  assert(filtered > 0 && filtered < total, `filter did not narrow results (${total} → ${filtered})`);
});

await step("Product detail page + add to cart updates indicator and opens drawer", async () => {
  await go("/products/cream-chargers-8g-box-of-24");
  assert(await page.getByRole("heading", { level: 1 }).isVisible(), "no h1");
  assert(await page.getByText("Specifications").isVisible(), "no specs");
  await page.getByRole("button", { name: "Add to Cart" }).first().click();
  await page.getByRole("dialog", { name: "Your cart" }).waitFor();
  await page.getByText("Subtotal").first().waitFor();
  assert(await page.getByRole("button", { name: /Open cart, 1 item/ }).count(), "cart count not 1");
});

await step("Variant product: choose option and add", async () => {
  await go("/products/stainless-cream-whipper-1l");
  await page.getByRole("button", { name: /Matte black/ }).click();
  await page.getByRole("button", { name: "Add to Cart" }).first().click();
  await page.getByRole("dialog", { name: "Your cart" }).getByText("Matte black").waitFor();
});

await step("Cart page: quantity +/−, remove, persistence across reload", async () => {
  await go("/cart");
  await page.getByText("Total").first().waitFor();
  await page.getByRole("button", { name: "Increase quantity" }).first().click();
  await page.waitForTimeout(400);
  await page.reload({ waitUntil: "networkidle" });
  assert(await page.getByRole("button", { name: /Open cart, 3 items/ }).count(), "quantity not persisted after reload");
  await page.getByRole("button", { name: "Decrease quantity" }).first().click();
  await page.getByRole("button", { name: /Remove Stainless Steel Cream Whipper/ }).click();
  await page.waitForTimeout(400);
  assert(await page.getByRole("button", { name: /Open cart, 1 item/ }).count(), "remove/decrease failed");
  await page.getByText("Spend").or(page.getByText("Free")).first().waitFor();
});

await step("Checkout requires sign-in", async () => {
  await go("/checkout");
  assert(page.url().includes("/login?next=%2Fcheckout"), `not redirected: ${page.url()}`);
});

await step("Password field has a show/hide toggle", async () => {
  await go("/login");
  await page.getByLabel("Password", { exact: true }).fill("peekaboo1");
  await page.getByRole("button", { name: "Show password" }).click();
  assert((await page.locator("#password").getAttribute("type")) === "text", "password not revealed");
  await page.getByRole("button", { name: "Hide password" }).click();
  assert((await page.locator("#password").getAttribute("type")) === "password", "password not hidden again");
});

await step("Registration rejects under-18 date of birth", async () => {
  await go("/register?next=/checkout");
  await page.getByLabel("Full name").fill(customer.name);
  await page.getByLabel("Email").fill(customer.email);
  await page.getByLabel("Date of birth").fill("2015-01-01");
  await page.getByLabel("Password", { exact: true }).fill(customer.password);
  await page.getByLabel("Confirm password").fill(customer.password);
  await page.locator('input[name="acceptTerms"]').check();
  await page.getByRole("button", { name: "Create account" }).click();
  await page.getByText(/must be 18 or over/).waitFor();
  assert((await page.getByLabel("Email").inputValue()) === customer.email, "form was cleared after a validation error");
});

await step("Registration (18+) signs in and returns to checkout", async () => {
  await page.getByLabel("Date of birth").fill("1990-05-15");
  await page.getByLabel("Password", { exact: true }).fill(customer.password);
  await page.getByLabel("Confirm password").fill(customer.password);
  await page.locator('input[name="acceptTerms"]').check();
  await page.getByRole("button", { name: "Create account" }).click();
  await page.waitForURL((u) => u.pathname === "/checkout");
});

await step("Checkout validation: declarations and address required", async () => {
  await page.getByText("Order summary").waitFor();
  await waitEnabled(page.getByRole("button", { name: "Place order" }));
  await page.getByRole("button", { name: "Place order" }).click();
  await page.getByText("You must confirm you are 18 or over.").waitFor();
  await page.getByText("Enter the first line of the address.").waitFor();
  await page.getByLabel("Phone").fill("07700900123");
  await page.getByRole("button", { name: "Place order" }).click();
  await page.getByText("You must confirm you are 18 or over.").waitFor();
  assert((await page.getByLabel("Phone").inputValue()) === "07700900123", "checkout form was cleared after a validation error");
});

let orderNumber;
await step("Place order → held for age verification", async () => {
  await page.getByLabel("Phone").fill("07700900123");
  await page.getByLabel("Address line 1").fill("1 Test Kitchen Street");
  await page.getByLabel("Town / city").fill("London");
  await page.getByLabel("Postcode").fill("SW1A 1AA");
  await page.getByRole("button", { name: /Bank transfer/ }).click();
  await page.locator('input[name="confirmAge"]').check();
  await page.locator('input[name="confirmCulinaryUse"]').check();
  await page.locator('input[name="confirmNoMisuse"]').check();
  await waitEnabled(page.getByRole("button", { name: "Place order" }));
  await page.getByRole("button", { name: "Place order" }).click();
  await page.waitForURL(/\/checkout\/success/);
  orderNumber = new URL(page.url()).searchParams.get("order");
  await page.getByText("Awaiting age verification").waitFor();
  assert(await page.getByRole("button", { name: /Open cart, [1-9]/ }).count() === 0, "cart not cleared");
});

await step("Account: order history + saved address", async () => {
  await go("/account/orders");
  assert(orderNumber, "no order number");
  await page.getByRole("link", { name: orderNumber }).first().waitFor();
  await go("/account/addresses");
  await page.getByText("1 Test Kitchen Street").waitFor();
});

await step("Wholesale application submission", async () => {
  await go("/wholesale");
  await page.getByLabel("Company name").fill("E2E Test Bistro Ltd");
  await page.getByLabel("Business type").selectOption("Restaurant");
  await page.getByLabel("Phone").first().fill("07700900123");
  await page.getByLabel("Business address").fill("1 Test Kitchen Street");
  await page.locator("#apply").getByLabel("Town / city").fill("London");
  await page.locator("#apply").getByLabel("Postcode").fill("SW1A 1AA");
  await page.locator('input[name="confirmBusiness"]').check();
  await page.getByRole("button", { name: "Submit application" }).click();
  await page.getByText("Application submitted").waitFor();
});

await step("Customer cannot access admin", async () => {
  await go("/admin");
  assert(page.url().includes("/account?denied=1"), `customer reached ${page.url()}`);
  const res = await page.request.post(`${BASE}/api/admin/upload`, { multipart: { file: { name: "x.png", mimeType: "image/png", buffer: Buffer.from([0x89, 0x50, 0x4e, 0x47]) } } });
  assert(res.status() === 403, `upload API returned ${res.status()} for customer`);
});

await step("Logout", async () => {
  await go("/account");
  await page.getByRole("button", { name: "Sign out" }).click();
  await page.waitForURL(BASE + "/");
  await go("/account");
  assert(page.url().includes("/login"), "still signed in");
});

await step("Sign-in is rate limited after repeated failures", async () => {
  await go("/login");
  const email = `nobody+${stamp}@example.com`;
  let limited = false;
  for (let i = 0; i < 10 && !limited; i++) {
    await page.getByLabel("Email").fill(email);
    await page.getByLabel("Password", { exact: true }).fill("wrong-password");
    await page.getByRole("button", { name: "Sign in" }).click();
    await page.getByText(/Incorrect email or password|Too many attempts/).waitFor();
    limited = await page.getByText(/Too many attempts/).isVisible();
  }
  assert(limited, "no rate limit after 10 failed attempts");
});

await step("Security headers present", async () => {
  const res = await page.request.get(BASE + "/");
  const h = res.headers();
  assert(h["x-frame-options"] === "DENY", "missing X-Frame-Options");
  assert(h["x-content-type-options"] === "nosniff", "missing nosniff");
  assert((h["content-security-policy"] ?? "").includes("frame-ancestors 'none'"), "missing CSP");
  assert(!h["x-powered-by"], "x-powered-by exposed");
});

await step("WhatsApp chat button + forgot-password routes to WhatsApp", async () => {
  await go("/");
  const btn = page.getByRole("link", { name: "Chat with us on WhatsApp" });
  assert((await btn.getAttribute("href"))?.startsWith("https://wa.me/447343053226"), "WhatsApp button has wrong number");
  await go("/forgot-password");
  const wa = page.getByRole("link", { name: "Message us on WhatsApp" });
  assert((await wa.getAttribute("href"))?.startsWith("https://wa.me/447343053226"), "forgot-password WhatsApp link wrong");
});

// ---------------- Admin
await step("Admin login → dashboard statistics", async () => {
  assert(ADMIN_EMAIL && ADMIN_PASSWORD, "ADMIN_EMAIL / ADMIN_PASSWORD not set");
  await go("/login");
  await page.getByLabel("Email").fill(ADMIN_EMAIL);
  await page.getByLabel("Password", { exact: true }).fill(ADMIN_PASSWORD);
  await page.getByRole("button", { name: "Sign in" }).click();
  await page.waitForURL(/\/admin/);
  await page.getByText("Awaiting age verification").first().waitFor();
  await page.screenshot({ path: `${SHOTS}/admin-dashboard.png`, fullPage: true });
});

await step("Admin verifies customer age → held order released for payment", async () => {
  await go(`/admin/orders?q=${orderNumber}`);
  await page.getByRole("link", { name: orderNumber }).first().click();
  await page.getByText("Age verification required").waitFor();
  await page.getByPlaceholder("e.g. passport check, Yoti").fill("E2E document check");
  await page.getByRole("button", { name: "Mark customer as age verified" }).click();
  await page.getByText("Pending payment").first().waitFor();
});

await step("Admin marks bank transfer received → status PAID → PROCESSING", async () => {
  await page.getByRole("button", { name: "Mark bank transfer received" }).click();
  await page.getByText("Bank transfer received").waitFor();
  await page.getByLabel("New status").selectOption("PROCESSING");
  await page.getByRole("button", { name: "Update status" }).click();
  await page.getByText("Order status updated.").waitFor();
});

await step("Admin approves wholesale application", async () => {
  await go("/admin/wholesale");
  const card = page.locator("div.rounded-md", { hasText: "E2E Test Bistro Ltd" }).first();
  await card.getByRole("button", { name: "Approve" }).click();
  await page.locator("div.rounded-md", { hasText: "E2E Test Bistro Ltd" }).first().getByText("APPROVED").waitFor();
});

let resetLink = "";
await step("Admin creates a password reset link for the customer", async () => {
  await go(`/admin/customers?q=${encodeURIComponent(customer.email)}`);
  await page.getByRole("link", { name: customer.name }).first().click();
  await page.getByRole("button", { name: "Create password reset link" }).click();
  const field = page.getByLabel("Reset link");
  await field.waitFor();
  resetLink = await field.inputValue();
  assert(resetLink.includes("/reset-password?token="), "no reset link shown");
});

const productName = `E2E Test Product ${stamp}`;
await step("Admin creates a product (with spec + image) and it appears in the store", async () => {
  await go("/admin/products/new");
  await page.getByLabel("Product name").fill(productName);
  await page.getByLabel("SKU").fill(`E2E-${stamp}`);
  await page.getByLabel("Short description").fill("Created by the automated test.");
  await page.getByLabel("Regular price").fill("19.99");
  await page.getByLabel("Stock").fill("5");
  await page.getByPlaceholder(/or add an existing path/).fill("/images/products/nozzles.svg");
  await page.getByRole("button", { name: "Add", exact: true }).click();
  await page.getByRole("button", { name: "Add row" }).click();
  await page.getByLabel("Specification label").fill("Test");
  await page.getByLabel("Specification value").fill("Yes");
  await page.getByRole("button", { name: "Create product" }).click();
  await page.getByText("Product created.").waitFor();
  await go(`/products?q=${encodeURIComponent(productName)}`);
  await page.getByRole("link", { name: productName }).first().waitFor();
});

await step("Admin edits price (sale price validation + save)", async () => {
  await go(`/admin/products?q=${stamp}`);
  await page.getByRole("link", { name: productName }).click();
  await page.getByLabel("Sale price").fill("25.00");
  await page.getByRole("button", { name: "Save changes" }).click();
  await page.getByText("Sale price must be lower than the regular price.").waitFor();
  await page.getByLabel("Sale price").fill("14.99");
  await page.getByRole("button", { name: "Save changes" }).click();
  await page.getByText("Product saved.").waitFor();
});

await step("Admin deletes the product", async () => {
  await page.getByRole("button", { name: "Delete" }).click();
  await page.waitForURL(/deleted=1/);
});

await step("Customer resets password with the staff link, then signs in", async () => {
  assert(resetLink, "no reset link from previous step");
  const c = await browser.newContext();
  c.setDefaultTimeout(TIMEOUT);
  const p = await c.newPage();
  await p.goto(resetLink, { waitUntil: "networkidle" });
  await p.getByRole("button", { name: "I am 18 or over" }).click();
  await p.getByLabel("New password", { exact: true }).fill("NewPass123!");
  await p.getByLabel("Confirm new password").fill("NewPass123!");
  await p.getByRole("button", { name: /reset password/i }).click();
  await p.getByText("Your password has been reset").waitFor();
  await p.goto(resetLink, { waitUntil: "networkidle" });
  await p.getByLabel("New password", { exact: true }).fill("Another123!");
  await p.getByLabel("Confirm new password").fill("Another123!");
  await p.getByRole("button", { name: /reset password/i }).click();
  await p.getByText("invalid or has expired").waitFor();
  await p.goto(BASE + "/login", { waitUntil: "networkidle" });
  await p.getByLabel("Email").fill(customer.email);
  await p.getByLabel("Password", { exact: true }).fill("NewPass123!");
  await p.getByRole("button", { name: "Sign in" }).click();
  await p.waitForURL(/\/account/);
  await c.close();
});

await step("Mobile layout: nav menu, filter drawer, cart drawer", async () => {
  const m = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  m.setDefaultTimeout(TIMEOUT);
  const mp = await m.newPage();
  mp.on("pageerror", (e) => consoleErrors.push(`mobile ${mp.url()} :: ${e.message}`));
  await mp.goto(BASE + "/products", { waitUntil: "networkidle" });
  await mp.getByRole("button", { name: "I am 18 or over" }).click();
  await mp.screenshot({ path: `${SHOTS}/mobile-products.png`, fullPage: false });
  await mp.getByRole("button", { name: "Filters" }).click();
  await mp.getByRole("heading", { name: "Refine Selection" }).waitFor();
  await mp.getByRole("button", { name: "Close filters" }).click();
  await mp.getByRole("button", { name: "Open menu" }).click();
  await mp.getByRole("navigation", { name: "Mobile" }).getByRole("link", { name: "Wholesale" }).waitFor();
  await mp.screenshot({ path: `${SHOTS}/mobile-menu.png` });
  await mp.getByRole("button", { name: "Close menu" }).click();
  await mp.getByRole("button", { name: "Add to Cart" }).first().click();
  await mp.getByRole("dialog", { name: "Your cart" }).getByText("Checkout").waitFor();
  await mp.screenshot({ path: `${SHOTS}/mobile-cart.png` });
  await mp.getByRole("button", { name: "Close cart" }).click();
  const overflow = await mp.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
  assert(!overflow, "horizontal overflow on mobile");
  await m.close();
});

await browser.close();

// ---------------- Cleanup: remove test customer data and restore reserved stock
const db = new PrismaClient();
try {
  const users = await db.user.findMany({ where: { email: customer.email }, select: { id: true } });
  for (const u of users) {
    const orders = await db.order.findMany({ where: { userId: u.id }, include: { items: true } });
    for (const o of orders) {
      if (o.status !== "CANCELLED") {
        for (const i of o.items) {
          if (i.variantId) await db.productVariant.updateMany({ where: { id: i.variantId }, data: { stock: { increment: i.quantity } } });
          else if (i.productId) await db.product.updateMany({ where: { id: i.productId }, data: { stock: { increment: i.quantity } } });
          if (i.productId) await db.product.updateMany({ where: { id: i.productId }, data: { soldCount: { decrement: i.quantity } } });
        }
      }
    }
    await db.complianceEvent.deleteMany({ where: { userId: u.id } });
    await db.order.deleteMany({ where: { userId: u.id } });
    await db.user.delete({ where: { id: u.id } });
  }
  await db.product.deleteMany({ where: { sku: `E2E-${stamp}` } });
  console.log("cleanup: test customer, orders and product removed; stock restored");
} finally {
  await db.$disconnect();
}

if (consoleErrors.length > 50) results.push({ name: "No runaway browser errors", ok: false, error: `${consoleErrors.length} console errors` });
const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} steps passed`);
if (consoleErrors.length) console.log(`Browser console errors (${consoleErrors.length}):\n  ${[...new Set(consoleErrors)].slice(0, 15).join("\n  ")}`);
process.exit(failed.length ? 1 : 0);
