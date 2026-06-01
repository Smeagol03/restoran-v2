import { format } from "date-fns";

// ==========================================
// Order Number Generator (Client-side preview)
// ==========================================
// Catatan: Order number resmi akan di-generate di Edge Function
// untuk mencegah duplikasi. Ini hanya untuk preview di UI.

/**
 * Generate order number format: ROMS-YYYYMMDD-XXXX
 * @example generateOrderNumber() → "ROMS-20260601-A3F7"
 */
export function generateOrderNumber(): string {
  const dateStr = format(new Date(), "yyyyMMdd");
  const randomPart = Math.random()
    .toString(36)
    .substring(2, 6)
    .toUpperCase();

  return `ROMS-${dateStr}-${randomPart}`;
}
