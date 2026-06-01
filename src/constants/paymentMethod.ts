// ==========================================
// Payment Method Constants
// ==========================================

interface PaymentMethodConfig {
  id: string;
  label: string;
  description: string;
  icon: string; // Lucide icon name or custom
  category: "ewallet" | "bank_transfer" | "qris" | "va";
}

/** Metode pembayaran yang didukung */
export const PAYMENT_METHODS: PaymentMethodConfig[] = [
  {
    id: "qris",
    label: "QRIS",
    description: "Scan untuk bayar dari semua e-wallet & bank",
    icon: "QrCode",
    category: "qris",
  },
  {
    id: "gopay",
    label: "GoPay",
    description: "Bayar langsung via GoPay",
    icon: "Wallet",
    category: "ewallet",
  },
  {
    id: "shopeepay",
    label: "ShopeePay",
    description: "Bayar langsung via ShopeePay",
    icon: "Wallet",
    category: "ewallet",
  },
  {
    id: "bank_transfer_bca",
    label: "BCA Virtual Account",
    description: "Transfer via BCA",
    icon: "Building2",
    category: "va",
  },
  {
    id: "bank_transfer_bni",
    label: "BNI Virtual Account",
    description: "Transfer via BNI",
    icon: "Building2",
    category: "va",
  },
  {
    id: "bank_transfer_bri",
    label: "BRI Virtual Account",
    description: "Transfer via BRI",
    icon: "Building2",
    category: "va",
  },
  {
    id: "bank_transfer_mandiri",
    label: "Mandiri Virtual Account",
    description: "Transfer via Bank Mandiri",
    icon: "Building2",
    category: "va",
  },
];

/** Kelompokkan metode pembayaran berdasarkan kategori */
export const PAYMENT_METHOD_CATEGORIES = [
  { id: "qris", label: "QRIS", description: "Scan & Bayar" },
  { id: "ewallet", label: "E-Wallet", description: "Dompet Digital" },
  { id: "va", label: "Virtual Account", description: "Transfer Bank" },
] as const;
