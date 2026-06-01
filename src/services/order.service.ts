import { supabase } from "@/lib/supabase";
import type {
  Order,
  OrderItem,
  OrderWithItems,
  OrderFilters,
  Payment,
} from "@/types/order.types";
import { parsePrice } from "@/utils/formatCurrency";

// ==========================================
// Order Service — Fungsi panggil Supabase
// ==========================================

/**
 * Ambil daftar pesanan dengan filter dan pagination.
 * Untuk staff: semua pesanan. Untuk customer: hanya pesanan sendiri (via RLS).
 */
export async function getOrders(filters?: OrderFilters): Promise<Order[]> {
  const limit = filters?.limit ?? 20;
  const page = filters?.page ?? 1;
  const offset = (page - 1) * limit;

  let query = supabase
    .from("orders")
    .select("*")
    .range(offset, offset + limit - 1)
    .order("created_at", { ascending: false });

  if (filters?.status) {
    query = query.eq("status", filters.status);
  }

  if (filters?.orderType) {
    query = query.eq("order_type", filters.orderType);
  }

  if (filters?.search) {
    query = query.or(
      `order_number.ilike.%${filters.search}%,customer_name.ilike.%${filters.search}%`
    );
  }

  if (filters?.dateFrom) {
    query = query.gte("created_at", filters.dateFrom);
  }

  if (filters?.dateTo) {
    query = query.lte("created_at", filters.dateTo);
  }

  const { data, error } = await query;
  if (error) throw error;

  return (data ?? []).map(mapOrder);
}

/**
 * Ambil pesanan milik customer yang sedang login.
 */
export async function getMyOrders(userId: string): Promise<Order[]> {
  const { data, error } = await supabase
    .from("orders")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) throw error;
  return (data ?? []).map(mapOrder);
}

/**
 * Ambil detail pesanan beserta order items dan payment.
 */
export async function getOrderById(id: string): Promise<OrderWithItems> {
  const { data, error } = await supabase
    .from("orders")
    .select("*, order_items(*), payments(*)")
    .eq("id", id)
    .single();

  if (error) throw error;

  return {
    ...mapOrder(data),
    orderItems: (data.order_items ?? []).map(mapOrderItem),
    payment: data.payments ? mapPayment(data.payments) : null,
  };
}

/**
 * Update status pesanan (untuk kasir/manager/admin).
 */
export async function updateOrderStatus(
  orderId: string,
  status: string,
  cancelReason?: string,
  cancelledBy?: string
): Promise<Order> {
  const updateData: Record<string, unknown> = { status };

  if (status === "cancelled" && cancelReason) {
    updateData.cancel_reason = cancelReason;
    updateData.cancelled_by = cancelledBy;
    updateData.cancelled_at = new Date().toISOString();
  }

  const { data, error } = await supabase
    .from("orders")
    .update(updateData)
    .eq("id", orderId)
    .select()
    .single();

  if (error) throw error;
  return mapOrder(data);
}

// ==========================================
// Mapper Helpers
// ==========================================

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapOrder(raw: any): Order {
  return {
    id: raw.id,
    orderNumber: raw.order_number,
    userId: raw.user_id,
    customerName: raw.customer_name,
    customerPhone: raw.customer_phone,
    notes: raw.notes,
    orderType: raw.order_type,
    status: raw.status,
    subtotal: parsePrice(raw.subtotal),
    discountAmount: parsePrice(raw.discount_amount),
    taxAmount: parsePrice(raw.tax_amount),
    totalAmount: parsePrice(raw.total_amount),
    cancelReason: raw.cancel_reason,
    cancelledBy: raw.cancelled_by,
    cancelledAt: raw.cancelled_at,
    createdAt: raw.created_at,
    updatedAt: raw.updated_at,
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapOrderItem(raw: any): OrderItem {
  return {
    id: raw.id,
    orderId: raw.order_id,
    menuItemId: raw.menu_item_id,
    menuItemName: raw.menu_item_name,
    menuItemPrice: parsePrice(raw.menu_item_price),
    qty: raw.qty,
    subtotal: parsePrice(raw.subtotal),
    notes: raw.notes,
    createdAt: raw.created_at,
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapPayment(raw: any): Payment {
  return {
    id: raw.id,
    orderId: raw.order_id,
    provider: raw.provider,
    transactionId: raw.transaction_id,
    snapToken: raw.snap_token,
    paymentType: raw.payment_type,
    status: raw.status,
    amount: parsePrice(raw.amount),
    rawResponse: raw.raw_response,
    paidAt: raw.paid_at,
    expiredAt: raw.expired_at,
    createdAt: raw.created_at,
    updatedAt: raw.updated_at,
  };
}
