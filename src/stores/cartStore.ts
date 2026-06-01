import { create } from "zustand";
import { persist } from "zustand/middleware";

// ==========================================
// Cart Store (Zustand) — untuk Guest User
// ==========================================
// User login menggunakan DB (via cart.service.ts)
// Guest user menggunakan store ini (localStorage)

interface GuestCartItem {
  menuItemId: string;
  name: string;
  price: number;
  imageUrl: string | null;
  qty: number;
  notes: string;
  stock: number;
}

interface CartStore {
  items: GuestCartItem[];
  
  // Actions
  addItem: (item: Omit<GuestCartItem, "qty" | "notes"> & { qty?: number; notes?: string }) => void;
  removeItem: (menuItemId: string) => void;
  updateQty: (menuItemId: string, qty: number) => void;
  updateNotes: (menuItemId: string, notes: string) => void;
  clearCart: () => void;

  // Computed (diakses sebagai method)
  getTotalItems: () => number;
  getSubtotal: () => number;
}

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],

      addItem: (item) => {
        set((state) => {
          const existing = state.items.find(
            (i) => i.menuItemId === item.menuItemId
          );

          if (existing) {
            return {
              items: state.items.map((i) =>
                i.menuItemId === item.menuItemId
                  ? { ...i, qty: i.qty + (item.qty ?? 1) }
                  : i
              ),
            };
          }

          return {
            items: [
              ...state.items,
              {
                menuItemId: item.menuItemId,
                name: item.name,
                price: item.price,
                imageUrl: item.imageUrl,
                qty: item.qty ?? 1,
                notes: item.notes ?? "",
                stock: item.stock,
              },
            ],
          };
        });
      },

      removeItem: (menuItemId) => {
        set((state) => ({
          items: state.items.filter((i) => i.menuItemId !== menuItemId),
        }));
      },

      updateQty: (menuItemId, qty) => {
        if (qty <= 0) {
          get().removeItem(menuItemId);
          return;
        }

        set((state) => ({
          items: state.items.map((i) =>
            i.menuItemId === menuItemId ? { ...i, qty } : i
          ),
        }));
      },

      updateNotes: (menuItemId, notes) => {
        set((state) => ({
          items: state.items.map((i) =>
            i.menuItemId === menuItemId ? { ...i, notes } : i
          ),
        }));
      },

      clearCart: () => set({ items: [] }),

      getTotalItems: () => {
        return get().items.reduce((sum, item) => sum + item.qty, 0);
      },

      getSubtotal: () => {
        return get().items.reduce(
          (sum, item) => sum + item.price * item.qty,
          0
        );
      },
    }),
    {
      name: "roms-guest-cart", // localStorage key
      version: 1,
    }
  )
);
