import type { OrderStatus, PaymentStatus } from "@/types/order.types";

// ==========================================
// Order Status Constants
// ==========================================

interface StatusConfig {
  label: string;
  color: string; // Tailwind color class suffix
  bgColor: string;
  textColor: string;
  icon: string; // Lucide icon name
  description: string;
}

/** Konfigurasi tampilan status pesanan */
export const ORDER_STATUS_CONFIG: Record<OrderStatus, StatusConfig> = {
  pending_payment: {
    label: "Menunggu Pembayaran",
    color: "yellow",
    bgColor: "bg-yellow-500/10",
    textColor: "text-yellow-500",
    icon: "Clock",
    description: "Pesanan menunggu pembayaran dari pelanggan",
  },
  paid: {
    label: "Dibayar",
    color: "blue",
    bgColor: "bg-blue-500/10",
    textColor: "text-blue-500",
    icon: "CreditCard",
    description: "Pembayaran berhasil, menunggu diproses",
  },
  processing: {
    label: "Diproses",
    color: "orange",
    bgColor: "bg-orange-500/10",
    textColor: "text-orange-500",
    icon: "ChefHat",
    description: "Pesanan sedang disiapkan",
  },
  completed: {
    label: "Selesai",
    color: "green",
    bgColor: "bg-emerald-500/10",
    textColor: "text-emerald-500",
    icon: "CheckCircle",
    description: "Pesanan telah selesai dan siap diambil",
  },
  cancelled: {
    label: "Dibatalkan",
    color: "red",
    bgColor: "bg-red-500/10",
    textColor: "text-red-500",
    icon: "XCircle",
    description: "Pesanan dibatalkan",
  },
};

/** Urutan progres status pesanan untuk timeline */
export const ORDER_STATUS_FLOW: OrderStatus[] = [
  "pending_payment",
  "paid",
  "processing",
  "completed",
];

/** Konfigurasi tampilan status pembayaran */
export const PAYMENT_STATUS_CONFIG: Record<PaymentStatus, StatusConfig> = {
  pending: {
    label: "Pending",
    color: "yellow",
    bgColor: "bg-yellow-500/10",
    textColor: "text-yellow-500",
    icon: "Clock",
    description: "Menunggu pembayaran",
  },
  paid: {
    label: "Lunas",
    color: "green",
    bgColor: "bg-emerald-500/10",
    textColor: "text-emerald-500",
    icon: "CheckCircle",
    description: "Pembayaran berhasil",
  },
  failed: {
    label: "Gagal",
    color: "red",
    bgColor: "bg-red-500/10",
    textColor: "text-red-500",
    icon: "XCircle",
    description: "Pembayaran gagal",
  },
  expired: {
    label: "Kedaluwarsa",
    color: "zinc",
    bgColor: "bg-zinc-500/10",
    textColor: "text-zinc-500",
    icon: "Timer",
    description: "Waktu pembayaran habis",
  },
  refunded: {
    label: "Dikembalikan",
    color: "purple",
    bgColor: "bg-purple-500/10",
    textColor: "text-purple-500",
    icon: "RotateCcw",
    description: "Dana dikembalikan",
  },
};
