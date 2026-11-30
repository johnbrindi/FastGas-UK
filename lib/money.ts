export function formatMoney(minor: number, currency = "GBP"): string {
  return new Intl.NumberFormat("en-GB", { style: "currency", currency }).format(minor / 100);
}

/** Parse a user-entered decimal amount ("12.50") into minor units. Returns null when invalid. */
export function toMinor(value: string | number | null | undefined): number | null {
  if (value === null || value === undefined || value === "") return null;
  let n: number;
  if (typeof value === "number") {
    n = value;
  } else {
    // Allow currency symbols, thousands separators and whitespace; reject anything else (e.g. "-5", "1e3").
    const cleaned = value.replace(/[£$€,\s]/g, "");
    if (!/^\d+(\.\d+)?$/.test(cleaned)) return null;
    n = Number(cleaned);
  }
  if (!Number.isFinite(n) || n < 0) return null;
  return Math.round(n * 100);
}

export function toMajor(minor: number | null | undefined): string {
  if (minor === null || minor === undefined) return "";
  return (minor / 100).toFixed(2);
}
