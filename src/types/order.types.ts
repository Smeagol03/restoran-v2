// ==========================================
// Order, Payment & Cart Types
// ==========================================

/** Status pesanan sesuai skema database */
export type OrderStatus =
  | "pending_payment"
  | "paid"
  | "processing"
  | "completed"
  | "cancelled";

/** Tipe pesanan */
export type OrderType = "online" | "dine_in" | "takeaway";

/** Status pembayaran */
export type PaymentStatus =
  | "pending"
  | "paid"
  | "failed"
  | "expired"
  | "refunded";

/** Provider pembayaran */
export type PaymentProvider = "midtrans" | "xendit" | "duitku";

/** Tipe data pesanan sesuai skema database */
export interface Order {
  id: string;
  orderNumber: string;
  userId: string | null;
  customerName: string;
  customerPhone: string;
  notes: string | null;
  orderType: OrderType;
  status: OrderStatus;
  subtotal: number;
  discountAmount: number;
  taxAmount: number;
  totalAmount: number;
  cancelReason: string | null;
  cancelledBy: string | null;
  cancelledAt: string | null;
  createdAt: string;
  updatedAt: string;
}

/** Item dalam pesanan (snapshot data saat order dibuat) */
export interface OrderItem {
  id: string;
  orderId: string;
  menuItemId: string | null;
  menuItemName: string;
  menuItemPrice: number;
  qty: number;
  subtotal: number;
  notes: string | null;
  createdAt: string;
}

/** Order dengan detail order items */
export interface OrderWithItems extends Order {
  orderItems: OrderItem[];
  payment: Payment | null;
}

/** Tipe data pembayaran */
export interface Payment {
  id: string;
  orderId: string;
  provider: PaymentProvider;
  transactionId: string | null;
  snapToken: string | null;
  paymentType: string | null;
  status: PaymentStatus;
  amount: number;
  rawResponse: Record<string, unknown> | null;
  paidAt: string | null;
  expiredAt: string | null;
  createdAt: string;
  updatedAt: string;
}

/** Tipe data cart item */
export interface CartItem {
  id: string;
  userId: string | null;
  sessionId: string | null;
  menuItemId: string;
  qty: number;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
}

/** Cart item dengan data menu di-join */
export interface CartItemWithMenu extends CartItem {
  menuItem: {
    id: string;
    name: string;
    price: number;
    imageUrl: string | null;
    stock: number;
    isActive: boolean;
  };
}

/** Filter untuk daftar pesanan */
export interface OrderFilters {
  status?: OrderStatus;
  orderType?: OrderType;
  search?: string;
  dateFrom?: string;
  dateTo?: string;
  page?: number;
  limit?: number;
}

/** Data untuk membuat pesanan baru */
export interface CreateOrderPayload {
  customerName: string;
  customerPhone: string;
  notes?: string;
  orderType: OrderType;
  discountCode?: string;
  items: Array<{
    menuItemId: string;
    qty: number;
    notes?: string;
  }>;
}

/** Tipe data notifikasi */
export interface Notification {
  id: string;
  userId: string | null;
  title: string;
  body: string;
  type:
    | "order_paid"
    | "order_processing"
    | "order_completed"
    | "order_cancelled"
    | "system";
  referenceId: string | null;
  isRead: boolean;
  createdAt: string;
}
