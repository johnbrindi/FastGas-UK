"use client";

import Image from "next/image";
import { useState } from "react";
import { ArrowDown, ArrowUp, Loader2, Plus, Trash2, Upload } from "lucide-react";
import { saveProductAction } from "@/app/actions/admin";
import { Button } from "@/components/ui/button";
import { Checkbox, Input, Select, Textarea } from "@/components/ui/form";
import { SubmitButton } from "@/components/ui/submit-button";
import { toMajor, toMinor } from "@/lib/money";
import { ActionForm, AdminField } from "./action-form";
import { uploadImage } from "./image-field";

export type ProductFormData = {
  id?: string;
  name: string;
  slug: string;
  sku: string;
  shortDescription: string | null;
  description: string | null;
  categoryId: string | null;
  brandId: string | null;
  price: number;
  salePrice: number | null;
  wholesalePrice: number | null;
  wholesaleMinQty: number;
  stock: number;
  isActive: boolean;
  isFeatured: boolean;
  isBestseller: boolean;
  isNew: boolean;
  ageRestricted: boolean;
  wholesaleAvailable: boolean;
  images: { url: string; alt: string | null }[];
  variants: { id?: string; name: string; sku: string; price: number; salePrice: number | null; stock: number }[];
  specifications: { label: string; value: string }[];
};

type VariantRow = { id?: string; name: string; sku: string; price: string; salePrice: string; stock: string };

export function ProductForm({
  product,
  categories,
  brands,
}: {
  product?: ProductFormData;
  categories: { id: string; name: string }[];
  brands: { id: string; name: string }[];
}) {
  const [images, setImages] = useState(product?.images ?? []);
  const [newUrl, setNewUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [variants, setVariants] = useState<VariantRow[]>(
    (product?.variants ?? []).map((v) => ({ id: v.id, name: v.name, sku: v.sku, price: toMajor(v.price), salePrice: toMajor(v.salePrice), stock: String(v.stock) })),
  );
  const [specs, setSpecs] = useState(product?.specifications ?? []);

  const move = <T,>(list: T[], i: number, d: number) => {
    const next = [...list];
    const j = i + d;
    if (j < 0 || j >= next.length) return list;
    [next[i], next[j]] = [next[j], next[i]];
    return next;
  };

  const variantJson = JSON.stringify(
    variants.map((v) => ({ id: v.id, name: v.name.trim(), sku: v.sku.trim(), price: toMinor(v.price) ?? 0, salePrice: toMinor(v.salePrice), stock: Math.max(0, Number.parseInt(v.stock, 10) || 0) })),
  );

  return (
    <ActionForm action={saveProductAction} className="grid gap-6 lg:grid-cols-3">
      <input type="hidden" name="id" value={product?.id ?? ""} />
      <input type="hidden" name="images" value={JSON.stringify(images)} />
      <input type="hidden" name="variants" value={variantJson} />
      <input type="hidden" name="specs" value={JSON.stringify(specs.filter((s) => s.label.trim() && s.value.trim()))} />

      <div className="space-y-6 lg:col-span-2">
        <section className="space-y-4 rounded-md border bg-card p-5">
          <h2 className="font-semibold">Details</h2>
          <AdminField name="name" label="Product name">
            <Input id="name" name="name" defaultValue={product?.name} required />
          </AdminField>
          <div className="grid gap-4 sm:grid-cols-2">
            <AdminField name="slug" label="URL slug" hint="Leave blank to generate from the name.">
              <Input id="slug" name="slug" defaultValue={product?.slug} />
            </AdminField>
            <AdminField name="sku" label="SKU">
              <Input id="sku" name="sku" defaultValue={product?.sku} className="uppercase" />
            </AdminField>
          </div>
          <AdminField name="shortDescription" label="Short description" hint="Shown on product cards.">
            <Textarea id="shortDescription" name="shortDescription" rows={2} defaultValue={product?.shortDescription ?? ""} />
          </AdminField>
          <AdminField name="description" label="Full description" hint='Blank line = new paragraph. Start a line with "## " for a heading.'>
            <Textarea id="description" name="description" rows={8} defaultValue={product?.description ?? ""} />
          </AdminField>
        </section>

        <section className="rounded-md border bg-card p-5">
          <h2 className="mb-4 font-semibold">Images</h2>
          {images.length === 0 && <p className="mb-3 text-sm text-muted-foreground">No images yet.</p>}
          <ul className="mb-4 grid gap-3 sm:grid-cols-2">
            {images.map((img, i) => (
              <li key={img.url + i} className="flex items-center gap-3 rounded-md border p-2">
                <div className="relative size-16 shrink-0 overflow-hidden rounded bg-secondary">
                  {(img.url.startsWith("/images/") || img.url.startsWith("/api/media/")) && <Image src={img.url} alt="" fill sizes="64px" className="object-contain p-1" />}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs text-muted-foreground">{img.url}</p>
                  {i === 0 && <p className="text-[11px] font-semibold text-accent">Main image</p>}
                </div>
                <div className="flex flex-col">
                  <button type="button" className="rounded p-1 hover:bg-secondary" onClick={() => setImages((l) => move(l, i, -1))} aria-label="Move up">
                    <ArrowUp className="size-3.5" />
                  </button>
                  <button type="button" className="rounded p-1 hover:bg-secondary" onClick={() => setImages((l) => move(l, i, 1))} aria-label="Move down">
                    <ArrowDown className="size-3.5" />
                  </button>
                </div>
                <button type="button" className="rounded p-1 text-destructive hover:bg-secondary" onClick={() => setImages((l) => l.filter((_, j) => j !== i))} aria-label="Remove image">
                  <Trash2 className="size-4" />
                </button>
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap gap-2">
            <label className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90">
              {uploading ? <Loader2 className="size-4 animate-spin" /> : <Upload className="size-4" />} Upload images
              <input
                type="file"
                multiple
                accept="image/png,image/jpeg,image/webp,image/avif"
                className="sr-only"
                onChange={async (e) => {
                  const files = Array.from(e.target.files ?? []);
                  setUploading(true);
                  setUploadError(null);
                  for (const f of files) {
                    try {
                      const url = await uploadImage(f);
                      setImages((l) => [...l, { url, alt: null }]);
                    } catch (err) {
                      setUploadError(`${f.name}: ${(err as Error).message}`);
                    }
                  }
                  setUploading(false);
                  e.target.value = "";
                }}
              />
            </label>
            <div className="flex flex-1 gap-2">
              <Input value={newUrl} onChange={(e) => setNewUrl(e.target.value)} placeholder="or add an existing path, e.g. /images/products/regulator.svg" />
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  if (newUrl.trim()) setImages((l) => [...l, { url: newUrl.trim(), alt: null }]);
                  setNewUrl("");
                }}
              >
                Add
              </Button>
            </div>
          </div>
          {uploadError && <p className="mt-2 text-xs text-destructive">{uploadError}</p>}
        </section>

        <section className="rounded-md border bg-card p-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="font-semibold">Variants</h2>
              <p className="text-xs text-muted-foreground">Optional — e.g. sizes or finishes. Each variant has its own price and stock.</p>
            </div>
            <Button type="button" variant="outline" size="sm" onClick={() => setVariants((v) => [...v, { name: "", sku: "", price: "", salePrice: "", stock: "0" }])}>
              <Plus className="size-4" /> Add variant
            </Button>
          </div>
          {variants.length > 0 && (
            <div className="space-y-2">
              <div className="hidden grid-cols-12 gap-2 text-xs text-muted-foreground sm:grid">
                <span className="col-span-4">Name</span>
                <span className="col-span-3">SKU</span>
                <span className="col-span-2">Price</span>
                <span className="col-span-1">Sale</span>
                <span className="col-span-1">Stock</span>
              </div>
              {variants.map((v, i) => {
                const set = (k: keyof VariantRow, val: string) => setVariants((l) => l.map((row, j) => (j === i ? { ...row, [k]: val } : row)));
                return (
                  <div key={v.id ?? `new-${i}`} className="grid grid-cols-2 gap-2 sm:grid-cols-12">
                    <Input className="col-span-2 sm:col-span-4" placeholder="Name" value={v.name} onChange={(e) => set("name", e.target.value)} aria-label="Variant name" />
                    <Input className="sm:col-span-3" placeholder="SKU" value={v.sku} onChange={(e) => set("sku", e.target.value)} aria-label="Variant SKU" />
                    <Input className="sm:col-span-2" placeholder="0.00" inputMode="decimal" value={v.price} onChange={(e) => set("price", e.target.value)} aria-label="Variant price" />
                    <Input className="sm:col-span-1" placeholder="—" inputMode="decimal" value={v.salePrice} onChange={(e) => set("salePrice", e.target.value)} aria-label="Variant sale price" />
                    <Input className="sm:col-span-1" inputMode="numeric" value={v.stock} onChange={(e) => set("stock", e.target.value)} aria-label="Variant stock" />
                    <button type="button" className="flex items-center justify-center rounded text-destructive hover:bg-secondary sm:col-span-1" onClick={() => setVariants((l) => l.filter((_, j) => j !== i))} aria-label="Remove variant">
                      <Trash2 className="size-4" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section className="rounded-md border bg-card p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-semibold">Specifications</h2>
            <Button type="button" variant="outline" size="sm" onClick={() => setSpecs((s) => [...s, { label: "", value: "" }])}>
              <Plus className="size-4" /> Add row
            </Button>
          </div>
          <div className="space-y-2">
            {specs.map((s, i) => (
              <div key={i} className="flex gap-2">
                <Input placeholder="Label" value={s.label} onChange={(e) => setSpecs((l) => l.map((r, j) => (j === i ? { ...r, label: e.target.value } : r)))} aria-label="Specification label" />
                <Input placeholder="Value" value={s.value} onChange={(e) => setSpecs((l) => l.map((r, j) => (j === i ? { ...r, value: e.target.value } : r)))} aria-label="Specification value" />
                <button type="button" className="rounded px-2 text-destructive hover:bg-secondary" onClick={() => setSpecs((l) => l.filter((_, j) => j !== i))} aria-label="Remove row">
                  <Trash2 className="size-4" />
                </button>
              </div>
            ))}
          </div>
        </section>
      </div>

      <div className="space-y-6">
        <section className="space-y-4 rounded-md border bg-card p-5">
          <h2 className="font-semibold">Pricing & stock</h2>
          <div className="grid grid-cols-2 gap-3">
            <AdminField name="price" label="Regular price">
              <Input id="price" name="price" inputMode="decimal" defaultValue={toMajor(product?.price)} />
            </AdminField>
            <AdminField name="salePrice" label="Sale price">
              <Input id="salePrice" name="salePrice" inputMode="decimal" defaultValue={toMajor(product?.salePrice)} placeholder="—" />
            </AdminField>
            <AdminField name="stock" label="Stock" hint="Used when there are no variants.">
              <Input id="stock" name="stock" inputMode="numeric" defaultValue={product?.stock ?? 0} />
            </AdminField>
          </div>
        </section>

        <section className="space-y-4 rounded-md border bg-card p-5">
          <h2 className="font-semibold">Wholesale</h2>
          <Checkbox name="wholesaleAvailable" label="Available to trade accounts" defaultChecked={product?.wholesaleAvailable} />
          <div className="grid grid-cols-2 gap-3">
            <AdminField name="wholesalePrice" label="Trade price">
              <Input id="wholesalePrice" name="wholesalePrice" inputMode="decimal" defaultValue={toMajor(product?.wholesalePrice)} placeholder="—" />
            </AdminField>
            <AdminField name="wholesaleMinQty" label="Min. order qty">
              <Input id="wholesaleMinQty" name="wholesaleMinQty" inputMode="numeric" defaultValue={product?.wholesaleMinQty ?? 1} />
            </AdminField>
          </div>
          <p className="text-xs text-muted-foreground">Trade prices apply only to approved wholesale customers and are enforced on the server.</p>
        </section>

        <section className="space-y-4 rounded-md border bg-card p-5">
          <h2 className="font-semibold">Organisation</h2>
          <AdminField name="categoryId" label="Category">
            <Select id="categoryId" name="categoryId" defaultValue={product?.categoryId ?? ""}>
              <option value="">— None —</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </Select>
          </AdminField>
          <AdminField name="brandId" label="Brand">
            <Select id="brandId" name="brandId" defaultValue={product?.brandId ?? ""}>
              <option value="">— None —</option>
              {brands.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </Select>
          </AdminField>
          <div className="space-y-2">
            <Checkbox name="isActive" label="Visible in store" defaultChecked={product?.isActive ?? true} />
            <Checkbox name="isFeatured" label="Featured" defaultChecked={product?.isFeatured} />
            <Checkbox name="isBestseller" label="Bestseller badge" defaultChecked={product?.isBestseller} />
            <Checkbox name="isNew" label="New badge" defaultChecked={product?.isNew} />
            <Checkbox name="ageRestricted" label="Age-restricted (18+, verification required)" defaultChecked={product?.ageRestricted ?? true} />
          </div>
        </section>

        <SubmitButton size="lg" className="w-full" pendingText="Saving…">
          {product?.id ? "Save changes" : "Create product"}
        </SubmitButton>
      </div>
    </ActionForm>
  );
}
