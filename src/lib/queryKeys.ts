import type { MenuFilters } from "@/types/menu.types";
import type { OrderFilters } from "@/types/order.types";

// ==========================================
// TanStack Query Key Factory
// ==========================================
// Mengikuti pola factory sesuai PRD Section 9

export const queryKeys = {
  // --- Menu ---
  menus: {
    all: ["menus"] as const,
    list: (filters?: MenuFilters) => ["menus", "list", filters] as const,
    detail: (id: string) => ["menus", "detail", id] as const,
  },

  // --- Categories ---
  categories: {
    all: ["categories"] as const,
    list: () => ["categories", "list"] as const,
    detail: (id: string) => ["categories", "detail", id] as const,
  },

  // --- Orders ---
  orders: {
    all: ["orders"] as const,
    list: (filters?: OrderFilters) => ["orders", "list", filters] as const,
    detail: (id: string) => ["orders", "detail", id] as const,
    myOrders: (userId: string) => ["orders", "mine", userId] as const,
  },

  // --- Cart ---
  cart: {
    items: (userId?: string, sessionId?: string) =>
      ["cart", userId ?? sessionId] as const,
  },

  // --- Dashboard ---
  dashboard: {
    stats: (period: string) => ["dashboard", "stats", period] as const,
  },

  // --- Notifications ---
  notifications: {
    all: ["notifications"] as const,
    unread: (userId: string) =>
      ["notifications", "unread", userId] as const,
  },

  // --- Profiles ---
  profiles: {
    all: ["profiles"] as const,
    detail: (id: string) => ["profiles", "detail", id] as const,
  },
} as const;
