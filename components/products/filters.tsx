"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useOptimistic, useState, useTransition } from "react";
import { SlidersHorizontal, X } from "lucide-react";
import { cn } from "@/lib/utils";

type Category = { slug: string; name: string; count: number };

export const PRICE_BANDS = [
  { id: "0-25", label: "Under 25", min: undefined, max: 25 },
  { id: "25-50", label: "25 – 50", min: 25, max: 50 },
  { id: "50-100", label: "50 – 100", min: 50, max: 100 },
  { id: "100-", label: "Over 100", min: 100, max: undefined },
];

function useFilterNav() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [pending, start] = useTransition();
  // Reflect the new filter state immediately while the server renders the results.
  const [optimistic, setOptimistic] = useOptimistic(searchParams.toString());
  const params = new URLSearchParams(optimistic);
  const update = (changes: Record<string, string | null>) => {
    const next = new URLSearchParams(optimistic);
    for (const [k, v] of Object.entries(changes)) {
      if (v === null || v === "") next.delete(k);
      else next.set(k, v);
    }
    next.delete("page");
    start(() => {
      setOptimistic(next.toString());
      router.push(`${pathname}${next.size ? `?${next}` : ""}`, { scroll: false });
    });
  };
  return { params, update, pending };
}

function FilterPanel({ categories, currencySymbol, total }: { categories: Category[]; currencySymbol: string; total: number }) {
  const { params, update, pending } = useFilterNav();
  const active = params.get("category") ?? "";
  const min = params.get("min") ?? "";
  const max = params.get("max") ?? "";
  const [minInput, setMinInput] = useState(min);
  const [maxInput, setMaxInput] = useState(max);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMinInput(min);
    setMaxInput(max);
  }, [min, max]);
  const hasFilters = ["category", "min", "max", "inStock", "wholesale", "q"].some((k) => params.get(k));

  return (
    <div className={cn("space-y-7 text-sm transition-opacity", pending && "opacity-60")}>
      <section>
        <h3 className="mb-3 text-xs font-semibold uppercase tracking-widest text-muted-foreground">Categories</h3>
        <ul className="space-y-0.5">
          <li>
            <button type="button" onClick={() => update({ category: null })} className={cn("flex w-full justify-between rounded-md px-2 py-1.5 text-left hover:bg-secondary", !active && "bg-secondary font-semibold")}>
              All Products
            </button>
          </li>
          {categories.map((c) => (
            <li key={c.slug}>
              <button
                type="button"
                onClick={() => update({ category: c.slug })}
                className={cn("flex w-full justify-between rounded-md px-2 py-1.5 text-left hover:bg-secondary", active === c.slug && "bg-secondary font-semibold")}
              >
                <span>{c.name}</span>
                <span className="text-xs text-muted-foreground">{c.count}</span>
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h3 className="mb-3 text-xs font-semibold uppercase tracking-widest text-muted-foreground">Price</h3>
        <ul className="space-y-0.5">
          {PRICE_BANDS.map((b) => {
            const bMin = b.min?.toString() ?? "";
            const bMax = b.max?.toString() ?? "";
            const selected = min === bMin && max === bMax;
            return (
              <li key={b.id}>
                <button
                  type="button"
                  onClick={() => update(selected ? { min: null, max: null } : { min: bMin || null, max: bMax || null })}
                  className={cn("w-full rounded-md px-2 py-1.5 text-left hover:bg-secondary", selected && "bg-secondary font-semibold")}
                >
                  {b.label.replace(/(\d+)/g, `${currencySymbol}$1`)}
                </button>
              </li>
            );
          })}
        </ul>
        <form
          className="mt-3 flex items-end gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            update({ min: minInput || null, max: maxInput || null });
          }}
        >
          <label className="flex-1">
            <span className="mb-1 block text-xs text-muted-foreground">Min</span>
            <input value={minInput} onChange={(e) => setMinInput(e.target.value)} inputMode="decimal" type="number" min={0} className="h-9 w-full rounded-md border bg-card px-2" aria-label="Minimum price" />
          </label>
          <label className="flex-1">
            <span className="mb-1 block text-xs text-muted-foreground">Max</span>
            <input value={maxInput} onChange={(e) => setMaxInput(e.target.value)} inputMode="decimal" type="number" min={0} className="h-9 w-full rounded-md border bg-card px-2" aria-label="Maximum price" />
          </label>
          <button type="submit" className="h-9 rounded-md bg-primary px-3 text-xs font-medium text-primary-foreground">
            Go
          </button>
        </form>
      </section>

      <section>
        <h3 className="mb-3 text-xs font-semibold uppercase tracking-widest text-muted-foreground">Availability</h3>
        <div className="space-y-2">
          {[
            { key: "inStock", label: "In Stock" },
            { key: "wholesale", label: "Wholesale Available" },
          ].map((f) => (
            <label key={f.key} className="flex cursor-pointer items-center gap-2.5 px-2">
              <input type="checkbox" className="size-4 accent-[var(--accent)]" checked={params.get(f.key) === "1"} onChange={(e) => update({ [f.key]: e.target.checked ? "1" : null })} />
              {f.label}
            </label>
          ))}
        </div>
      </section>

      {hasFilters && (
        <button type="button" onClick={() => update({ category: null, min: null, max: null, inStock: null, wholesale: null, q: null })} className="text-xs font-semibold text-accent hover:underline">
          Clear all filters
        </button>
      )}
      <p className="text-xs text-muted-foreground lg:hidden">{total} products</p>
    </div>
  );
}

export function FilterSidebar(props: { categories: Category[]; currencySymbol: string; total: number }) {
  return (
    <aside className="hidden w-60 shrink-0 lg:block">
      <div className="sticky top-24 rounded-md border bg-card p-5">
        <h2 className="mb-5 font-serif text-lg font-semibold">Refine Selection</h2>
        <FilterPanel {...props} />
      </div>
    </aside>
  );
}

export function MobileFilters(props: { categories: Category[]; currencySymbol: string; total: number }) {
  const [open, setOpen] = useState(false);
  const params = useSearchParams();
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setOpen(false);
  }, [params]);
  return (
    <div className="lg:hidden">
      <button type="button" onClick={() => setOpen(true)} className="flex h-9 items-center gap-2 rounded-md border bg-card px-3 text-sm">
        <SlidersHorizontal className="size-4" /> Filters
      </button>
      {open && (
        <div className="fixed inset-0 z-50">
          <div className="absolute inset-0 bg-black/40" onClick={() => setOpen(false)} />
          <div className="absolute bottom-0 left-0 right-0 max-h-[85dvh] overflow-y-auto rounded-t-lg bg-card p-5 shadow-xl">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="font-serif text-lg font-semibold">Refine Selection</h2>
              <button type="button" onClick={() => setOpen(false)} className="rounded p-1 hover:bg-secondary" aria-label="Close filters">
                <X className="size-5" />
              </button>
            </div>
            <FilterPanel {...props} />
          </div>
        </div>
      )}
    </div>
  );
}

export function SortSelect({ options }: { options: readonly { value: string; label: string }[] }) {
  const { params, update } = useFilterNav();
  return (
    <label className="flex items-center gap-2 text-sm">
      <span className="hidden text-muted-foreground sm:inline">Sort by</span>
      <select value={params.get("sort") ?? "featured"} onChange={(e) => update({ sort: e.target.value === "featured" ? null : e.target.value })} className="h-9 rounded-md border bg-card px-2 text-sm" aria-label="Sort products">
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}
