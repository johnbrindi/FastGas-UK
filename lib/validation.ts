import { z } from "zod";

export type FormState = {
  ok?: boolean;
  message?: string;
  errors?: Record<string, string>;
};

export function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}

/** Converts FormData into a plain object; checkboxes become booleans when listed. */
export function formObject(fd: FormData, booleans: string[] = []): Record<string, unknown> {
  const obj: Record<string, unknown> = {};
  for (const [k, v] of fd.entries()) {
    if (typeof v === "string") obj[k] = v.trim();
  }
  for (const b of booleans) obj[b] = fd.get(b) === "on" || fd.get(b) === "true";
  return obj;
}

const optionalText = (max = 200) =>
  z
    .string()
    .max(max)
    .optional()
    .transform((v) => (v ? v : undefined));

export const emailSchema = z.string().trim().toLowerCase().email("Enter a valid email address.").max(200);
export const passwordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters.")
  .max(200)
  .regex(/[A-Za-z]/, "Password must contain a letter.")
  .regex(/[0-9]/, "Password must contain a number.");

export const registerSchema = z
  .object({
    name: z.string().min(2, "Enter your full name.").max(120),
    email: emailSchema,
    password: passwordSchema,
    confirmPassword: z.string(),
    dateOfBirth: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Enter your date of birth."),
    acceptTerms: z.literal(true, { message: "You must accept the terms and age policy." }),
  })
  .refine((d) => d.password === d.confirmPassword, { message: "Passwords do not match.", path: ["confirmPassword"] });

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Enter your password."),
});

export const profileSchema = z.object({
  name: z.string().min(2, "Enter your full name.").max(120),
  phone: optionalText(40),
  companyName: optionalText(160),
});

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Enter your current password."),
    password: passwordSchema,
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, { message: "Passwords do not match.", path: ["confirmPassword"] });

export const resetPasswordSchema = z
  .object({ token: z.string().min(10), password: passwordSchema, confirmPassword: z.string() })
  .refine((d) => d.password === d.confirmPassword, { message: "Passwords do not match.", path: ["confirmPassword"] });

export const addressSchema = z.object({
  label: optionalText(60),
  fullName: z.string().min(2, "Enter the recipient's name.").max(120),
  line1: z.string().min(3, "Enter the first line of the address.").max(200),
  line2: optionalText(200),
  city: z.string().min(2, "Enter a town or city.").max(100),
  region: optionalText(100),
  postalCode: z.string().min(2, "Enter a postcode.").max(20),
  country: z.string().length(2, "Choose a country.").toUpperCase(),
  phone: optionalText(40),
  isDefault: z.boolean().optional(),
});

export const checkoutSchema = addressSchema.extend({
  email: emailSchema,
  phone: z.string().min(6, "Enter a contact phone number.").max(40),
  paymentMethod: z.enum(["STRIPE", "BANK_TRANSFER"]),
  discountCode: optionalText(40),
  customerNote: optionalText(1000),
  saveAddress: z.boolean().optional(),
  confirmAge: z.literal(true, { message: "You must confirm you are 18 or over." }),
  confirmCulinaryUse: z.literal(true, { message: "You must confirm the products are for culinary/catering use only." }),
  confirmNoMisuse: z.literal(true, { message: "You must acknowledge the safety and misuse warning." }),
  cart: z.string().min(2, "Your cart is empty."),
});

export const contactSchema = z.object({
  name: z.string().min(2, "Enter your name.").max(120),
  email: emailSchema,
  phone: optionalText(40),
  company: optionalText(160),
  subject: optionalText(200),
  message: z.string().min(10, "Please write at least 10 characters.").max(5000),
});

export const wholesaleApplicationSchema = z.object({
  companyName: z.string().min(2, "Enter your company name.").max(160),
  registrationNumber: optionalText(60),
  vatNumber: optionalText(60),
  businessType: z.string().min(2, "Choose your business type.").max(80),
  contactName: z.string().min(2, "Enter a contact name.").max(120),
  email: emailSchema,
  phone: z.string().min(6, "Enter a phone number.").max(40),
  addressLine: z.string().min(3, "Enter your business address.").max(200),
  city: z.string().min(2, "Enter a town or city.").max(100),
  postalCode: z.string().min(2, "Enter a postcode.").max(20),
  country: z.string().length(2, "Choose a country.").toUpperCase(),
  website: optionalText(200),
  expectedVolume: optionalText(120),
  message: optionalText(3000),
  confirmBusiness: z.literal(true, { message: "Please confirm you are applying on behalf of a catering or hospitality business." }),
});
