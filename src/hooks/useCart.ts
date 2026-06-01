import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/lib/queryKeys";
import {
  getCartItems,
  addToCart,
  updateCartItemQty,
  removeCartItem,
  clearCart,
  updateCartItemNotes,
} from "@/services/cart.service";
import { useAuth } from "@/hooks/useAuth";
import { useCartStore } from "@/stores/cartStore";
import { toast } from "sonner";

// ==========================================
// Cart Hook — Abstraksi guest vs logged-in
// ==========================================

/**
 * Hook utama untuk cart. Mengabstraksi perbedaan antara:
 * - Guest user → Zustand store (localStorage)
 * - Logged-in user → Database via Supabase (cart.service.ts)
 */
export function useCart() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  // Zustand store untuk guest
  const guestStore = useCartStore();

  // TanStack Query untuk logged-in user
  const cartQuery = useQuery({
    queryKey: queryKeys.cart.items(user?.id),
    queryFn: () => getCartItems(user!.id),
    enabled: !!user,
  });

  // --- MUTATIONS (logged-in only) ---
  const addMutation = useMutation({
    mutationFn: ({
      menuItemId,
      qty,
      notes,
    }: {
      menuItemId: string;
      qty?: number;
      notes?: string;
    }) => addToCart(user!.id, menuItemId, qty, notes),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.cart.items(user?.id),
      });
      toast.success("Item ditambahkan ke keranjang");
    },
    onError: (error) => {
      toast.error(`Gagal menambahkan: ${error.message}`);
    },
  });

  const updateQtyMutation = useMutation({
    mutationFn: ({ cartItemId, qty }: { cartItemId: string; qty: number }) =>
      updateCartItemQty(cartItemId, qty),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.cart.items(user?.id),
      });
    },
  });

  const removeMutation = useMutation({
    mutationFn: (cartItemId: string) => removeCartItem(cartItemId),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.cart.items(user?.id),
      });
      toast.success("Item dihapus dari keranjang");
    },
  });

  const clearMutation = useMutation({
    mutationFn: () => clearCart(user!.id),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.cart.items(user?.id),
      });
    },
  });

  const updateNotesMutation = useMutation({
    mutationFn: ({
      cartItemId,
      notes,
    }: {
      cartItemId: string;
      notes: string;
    }) => updateCartItemNotes(cartItemId, notes),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.cart.items(user?.id),
      });
    },
  });

  // --- UNIFIED API ---

  if (user) {
    // Logged-in user: gunakan DB
    const items = cartQuery.data ?? [];
    return {
      items,
      isLoading: cartQuery.isLoading,
      totalItems: items.reduce((sum, item) => sum + item.qty, 0),
      subtotal: items.reduce(
        (sum, item) => sum + item.menuItem.price * item.qty,
        0
      ),
      addItem: (menuItemId: string, qty?: number, notes?: string) =>
        addMutation.mutate({ menuItemId, qty, notes }),
      updateQty: (cartItemId: string, qty: number) =>
        updateQtyMutation.mutate({ cartItemId, qty }),
      removeItem: (cartItemId: string) => removeMutation.mutate(cartItemId),
      clearCart: () => clearMutation.mutate(),
      updateNotes: (cartItemId: string, notes: string) =>
        updateNotesMutation.mutate({ cartItemId, notes }),
      isAdding: addMutation.isPending,
    };
  }

  // Guest user: gunakan Zustand
  return {
    items: guestStore.items.map((item) => ({
      id: item.menuItemId, // guest cart uses menuItemId as id
      userId: null,
      sessionId: null,
      menuItemId: item.menuItemId,
      qty: item.qty,
      notes: item.notes,
      createdAt: "",
      updatedAt: "",
      menuItem: {
        id: item.menuItemId,
        name: item.name,
        price: item.price,
        imageUrl: item.imageUrl,
        stock: item.stock,
        isActive: true,
      },
    })),
    isLoading: false,
    totalItems: guestStore.getTotalItems(),
    subtotal: guestStore.getSubtotal(),
    addItem: (
      menuItemId: string,
      qty?: number,
      notes?: string,
      meta?: { name: string; price: number; imageUrl: string | null; stock: number }
    ) => {
      if (meta) {
        guestStore.addItem({
          menuItemId,
          name: meta.name,
          price: meta.price,
          imageUrl: meta.imageUrl,
          stock: meta.stock,
          qty,
          notes,
        });
        toast.success("Item ditambahkan ke keranjang");
      }
    },
    updateQty: (menuItemId: string, qty: number) =>
      guestStore.updateQty(menuItemId, qty),
    removeItem: (menuItemId: string) => {
      guestStore.removeItem(menuItemId);
      toast.success("Item dihapus dari keranjang");
    },
    clearCart: () => guestStore.clearCart(),
    updateNotes: (menuItemId: string, notes: string) =>
      guestStore.updateNotes(menuItemId, notes),
    isAdding: false,
  };
}
