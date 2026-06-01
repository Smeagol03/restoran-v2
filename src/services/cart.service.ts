import { supabase } from "@/lib/supabase";
import type { CartItemWithMenu } from "@/types/order.types";
import { parsePrice } from "@/utils/formatCurrency";

// ==========================================
// Cart Service — Operasi cart di database (untuk user login)
// ==========================================

/**
 * Ambil semua item cart milik user yang sedang login.
 */
export async function getCartItems(
  userId: string
): Promise<CartItemWithMenu[]> {
  const { data, error } = await supabase
    .from("carts")
    .select(
      "*, menu_items(id, name, price, image_url, stock, is_active)"
    )
    .eq("user_id", userId)
    .order("created_at", { ascending: true });

  if (error) throw error;

  return (data ?? []).map(mapCartItemWithMenu);
}

/**
 * Tambah item ke cart (atau update qty jika sudah ada).
 */
export async function addToCart(
  userId: string,
  menuItemId: string,
  qty: number = 1,
  notes?: string
): Promise<void> {
  // Cek apakah item sudah ada di cart user
  const { data: existing } = await supabase
    .from("carts")
    .select("id, qty")
    .eq("user_id", userId)
    .eq("menu_item_id", menuItemId)
    .maybeSingle();

  if (existing) {
    // Update qty yang sudah ada
    const { error } = await supabase
      .from("carts")
      .update({ qty: existing.qty + qty, notes })
      .eq("id", existing.id);

    if (error) throw error;
  } else {
    // Insert baru
    const { error } = await supabase.from("carts").insert({
      user_id: userId,
      menu_item_id: menuItemId,
      qty,
      notes,
    });

    if (error) throw error;
  }
}

/**
 * Update jumlah item di cart.
 */
export async function updateCartItemQty(
  cartItemId: string,
  qty: number
): Promise<void> {
  if (qty <= 0) {
    return removeCartItem(cartItemId);
  }

  const { error } = await supabase
    .from("carts")
    .update({ qty })
    .eq("id", cartItemId);

  if (error) throw error;
}

/**
 * Hapus satu item dari cart.
 */
export async function removeCartItem(cartItemId: string): Promise<void> {
  const { error } = await supabase
    .from("carts")
    .delete()
    .eq("id", cartItemId);

  if (error) throw error;
}

/**
 * Kosongkan seluruh cart user.
 */
export async function clearCart(userId: string): Promise<void> {
  const { error } = await supabase
    .from("carts")
    .delete()
    .eq("user_id", userId);

  if (error) throw error;
}

/**
 * Update catatan per item cart.
 */
export async function updateCartItemNotes(
  cartItemId: string,
  notes: string
): Promise<void> {
  const { error } = await supabase
    .from("carts")
    .update({ notes })
    .eq("id", cartItemId);

  if (error) throw error;
}

// ==========================================
// Mapper Helper
// ==========================================

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapCartItemWithMenu(raw: any): CartItemWithMenu {
  return {
    id: raw.id,
    userId: raw.user_id,
    sessionId: raw.session_id,
    menuItemId: raw.menu_item_id,
    qty: raw.qty,
    notes: raw.notes,
    createdAt: raw.created_at,
    updatedAt: raw.updated_at,
    menuItem: raw.menu_items
      ? {
          id: raw.menu_items.id,
          name: raw.menu_items.name,
          price: parsePrice(raw.menu_items.price),
          imageUrl: raw.menu_items.image_url,
          stock: raw.menu_items.stock,
          isActive: raw.menu_items.is_active,
        }
      : {
          id: raw.menu_item_id,
          name: "Item Tidak Ditemukan",
          price: 0,
          imageUrl: null,
          stock: 0,
          isActive: false,
        },
  };
}
