"use client";

import { StatefulForm, useFormActionState } from "@/components/ui/stateful-form";

import { contactAction, wholesaleApplicationAction } from "@/app/actions/public";
import { Checkbox, Field, FormMessage, Input, Select, Textarea } from "@/components/ui/form";
import { SubmitButton } from "@/components/ui/submit-button";
import { COUNTRY_NAMES } from "@/lib/utils";
import type { FormState } from "@/lib/validation";

export function ContactForm({ type = "CONTACT", defaults }: { type?: "CONTACT" | "WHOLESALE"; defaults?: { name?: string; email?: string } }) {
  const [state, onSubmit, pending] = useFormActionState<FormState>(contactAction, {});
  if (state.ok) return <FormMessage ok message={state.message} />;
  const e = state.errors ?? {};
  return (
    <StatefulForm onSubmit={onSubmit} pending={pending} className="grid gap-4 sm:grid-cols-2" noValidate>
      <input type="hidden" name="type" value={type} />
      <input type="text" name="website_url" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      <div className="sm:col-span-2">
        <FormMessage message={state.message} />
      </div>
      <Field label="Name" name="name" error={e.name}>
        <Input id="name" name="name" defaultValue={defaults?.name} autoComplete="name" />
      </Field>
      <Field label="Email" name="email" error={e.email}>
        <Input id="email" name="email" type="email" defaultValue={defaults?.email} autoComplete="email" />
      </Field>
      <Field label="Phone (optional)" name="phone" error={e.phone}>
        <Input id="phone" name="phone" type="tel" autoComplete="tel" />
      </Field>
      <Field label="Company (optional)" name="company" error={e.company}>
        <Input id="company" name="company" autoComplete="organization" />
      </Field>
      <Field label="Subject" name="subject" error={e.subject} className="sm:col-span-2">
        <Input id="subject" name="subject" defaultValue={type === "WHOLESALE" ? "Wholesale enquiry" : ""} />
      </Field>
      <Field label="Message" name="message" error={e.message} className="sm:col-span-2">
        <Textarea id="message" name="message" rows={5} />
      </Field>
      <div>
        <SubmitButton pendingText="Sending…">Send message</SubmitButton>
      </div>
    </StatefulForm>
  );
}

const BUSINESS_TYPES = ["Restaurant", "Café / coffee shop", "Bakery / patisserie", "Hotel", "Event caterer", "Bar", "Food manufacturer", "Distributor / wholesaler", "Other"];

export function WholesaleApplicationForm({ defaults }: { defaults: { name: string; email: string; phone: string; company: string } }) {
  const [state, onSubmit, pending] = useFormActionState<FormState>(wholesaleApplicationAction, {});
  if (state.ok) return <FormMessage ok message={state.message} />;
  const e = state.errors ?? {};
  return (
    <StatefulForm onSubmit={onSubmit} pending={pending} className="grid gap-4 sm:grid-cols-2" noValidate>
      <div className="sm:col-span-2">
        <FormMessage message={state.message} />
      </div>
      <Field label="Company name" name="companyName" error={e.companyName}>
        <Input id="companyName" name="companyName" defaultValue={defaults.company} autoComplete="organization" />
      </Field>
      <Field label="Business type" name="businessType" error={e.businessType}>
        <Select id="businessType" name="businessType" defaultValue="">
          <option value="" disabled>
            Choose…
          </option>
          {BUSINESS_TYPES.map((b) => (
            <option key={b}>{b}</option>
          ))}
        </Select>
      </Field>
      <Field label="Company registration no. (optional)" name="registrationNumber" error={e.registrationNumber}>
        <Input id="registrationNumber" name="registrationNumber" />
      </Field>
      <Field label="VAT number (optional)" name="vatNumber" error={e.vatNumber}>
        <Input id="vatNumber" name="vatNumber" />
      </Field>
      <Field label="Contact name" name="contactName" error={e.contactName}>
        <Input id="contactName" name="contactName" defaultValue={defaults.name} />
      </Field>
      <Field label="Contact email" name="email" error={e.email}>
        <Input id="email" name="email" type="email" defaultValue={defaults.email} />
      </Field>
      <Field label="Phone" name="phone" error={e.phone}>
        <Input id="phone" name="phone" type="tel" defaultValue={defaults.phone} />
      </Field>
      <Field label="Website (optional)" name="website" error={e.website}>
        <Input id="website" name="website" type="url" placeholder="https://" />
      </Field>
      <Field label="Business address" name="addressLine" error={e.addressLine} className="sm:col-span-2">
        <Input id="addressLine" name="addressLine" />
      </Field>
      <Field label="Town / city" name="city" error={e.city}>
        <Input id="city" name="city" />
      </Field>
      <Field label="Postcode" name="postalCode" error={e.postalCode}>
        <Input id="postalCode" name="postalCode" />
      </Field>
      <Field label="Country" name="country" error={e.country}>
        <Select id="country" name="country" defaultValue="GB">
          {Object.entries(COUNTRY_NAMES).map(([code, name]) => (
            <option key={code} value={code}>
              {name}
            </option>
          ))}
        </Select>
      </Field>
      <Field label="Expected monthly volume (optional)" name="expectedVolume" error={e.expectedVolume}>
        <Input id="expectedVolume" name="expectedVolume" placeholder="e.g. 10 boxes of 100 chargers" />
      </Field>
      <Field label="Anything else? (optional)" name="message" error={e.message} className="sm:col-span-2">
        <Textarea id="message" name="message" rows={4} />
      </Field>
      <div className="sm:col-span-2">
        <Checkbox
          name="confirmBusiness"
          error={e.confirmBusiness}
          label="I confirm I am applying on behalf of a catering, hospitality or food business, that products will be used or resold only for culinary purposes, and that I am 18 or over."
        />
      </div>
      <div>
        <SubmitButton pendingText="Submitting…">Submit application</SubmitButton>
      </div>
    </StatefulForm>
  );
}
