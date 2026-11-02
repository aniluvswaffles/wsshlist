export function formatMoney(cents: number | null | undefined, currency = "USD"): string {
  if (cents == null) return "—";
  try {
    return new Intl.NumberFormat("en-US", { style: "currency", currency, maximumFractionDigits: 2 }).format(cents / 100);
  } catch {
    return `$${(cents / 100).toFixed(2)}`;
  }
}

/** Route an image through our proxy (for CDNs that refuse hotlinks). */
export function proxied(url: string): string {
  return `/api/img?u=${encodeURIComponent(url)}`;
}
