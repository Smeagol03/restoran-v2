// ==========================================
// Currency Formatting Utilities
// ==========================================

const currencyFormatter = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

/**
 * Format angka menjadi format Rupiah Indonesia.
 * @example formatCurrency(50000) → "Rp 50.000"
 */
export function formatCurrency(amount: number): string {
  return currencyFormatter.format(amount);
}

/**
 * Format angka menjadi format singkat.
 * @example formatCurrencyCompact(1500000) → "Rp 1,5jt"
 */
export function formatCurrencyCompact(amount: number): string {
  if (amount >= 1_000_000_000) {
    return `Rp ${(amount / 1_000_000_000).toFixed(1).replace(/\.0$/, "")}M`;
  }
  if (amount >= 1_000_000) {
    return `Rp ${(amount / 1_000_000).toFixed(1).replace(/\.0$/, "")}jt`;
  }
  if (amount >= 1_000) {
    return `Rp ${(amount / 1_000).toFixed(1).replace(/\.0$/, "")}rb`;
  }
  return formatCurrency(amount);
}

/**
 * Parse string numeric dari database menjadi angka.
 * Menangani kasus null dan string kosong.
 */
export function parsePrice(price: string | number | null | undefined): number {
  if (price === null || price === undefined || price === "") return 0;
  const parsed = typeof price === "string" ? parseFloat(price) : price;
  return isNaN(parsed) ? 0 : parsed;
}
