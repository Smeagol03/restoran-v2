import { format, formatDistanceToNow, isToday, isYesterday } from "date-fns";
import { id as localeID } from "date-fns/locale";

// ==========================================
// Date Formatting Utilities
// ==========================================

/**
 * Format tanggal lengkap.
 * @example formatDate("2026-06-01T10:00:00Z") → "1 Juni 2026"
 */
export function formatDate(date: string | Date): string {
  return format(new Date(date), "d MMMM yyyy", { locale: localeID });
}

/**
 * Format tanggal dengan waktu.
 * @example formatDateTime("2026-06-01T10:30:00Z") → "1 Jun 2026, 17:30"
 */
export function formatDateTime(date: string | Date): string {
  return format(new Date(date), "d MMM yyyy, HH:mm", { locale: localeID });
}

/**
 * Format waktu saja.
 * @example formatTime("2026-06-01T10:30:00Z") → "17:30"
 */
export function formatTime(date: string | Date): string {
  return format(new Date(date), "HH:mm", { locale: localeID });
}

/**
 * Format waktu relatif.
 * @example formatRelativeTime("2026-06-01T10:00:00Z") → "3 jam yang lalu"
 */
export function formatRelativeTime(date: string | Date): string {
  return formatDistanceToNow(new Date(date), {
    addSuffix: true,
    locale: localeID,
  });
}

/**
 * Format tanggal cerdas — tampilkan "Hari ini", "Kemarin", atau tanggal lengkap.
 * @example formatSmartDate("2026-06-01T10:30:00Z") → "Hari ini, 17:30"
 */
export function formatSmartDate(date: string | Date): string {
  const d = new Date(date);
  if (isToday(d)) return `Hari ini, ${formatTime(d)}`;
  if (isYesterday(d)) return `Kemarin, ${formatTime(d)}`;
  return formatDateTime(d);
}

/**
 * Format tanggal untuk API query (ISO date string).
 * @example formatDateForAPI(new Date()) → "2026-06-01"
 */
export function formatDateForAPI(date: Date): string {
  return format(date, "yyyy-MM-dd");
}
