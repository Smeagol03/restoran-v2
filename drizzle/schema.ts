import {
  pgTable,
  uuid,
  text,
  boolean,
  timestamp,
  integer,
  numeric,
  jsonb,
  unique,
  index,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

// ==========================================
// 1. PROFILES
// ==========================================
export const profiles = pgTable(
  "profiles",
  {
    id: uuid("id").primaryKey(), // References auth.users(id) in Supabase
    email: text("email").notNull().unique(),
    fullName: text("full_name"),
    phone: text("phone"),
    role: text("role", { enum: ["customer", "cashier", "manager", "admin"] })
      .notNull()
      .default("customer"),
    avatarUrl: text("avatar_url"),
    isActive: boolean("is_active").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("idx_profiles_role").on(table.role),
  ]
);

// ==========================================
// 2. CATEGORIES
// ==========================================
export const categories = pgTable(
  "categories",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    name: text("name").notNull().unique(),
    slug: text("slug").notNull().unique(),
    description: text("description"),
    imageUrl: text("image_url"),
    sortOrder: integer("sort_order").notNull().default(0),
    isActive: boolean("is_active").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  }
);

// ==========================================
// 3. MENU ITEMS
// ==========================================
export const menuItems = pgTable(
  "menu_items",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    categoryId: uuid("category_id").references(() => categories.id, {
      onDelete: "set null",
    }),
    name: text("name").notNull(),
    slug: text("slug").notNull().unique(),
    description: text("description"),
    price: numeric("price", { precision: 12, scale: 2 }).notNull(),
    imageUrl: text("image_url"),
    stock: integer("stock").notNull().default(-1), // -1 = unlimited, 0 = out of stock
    isActive: boolean("is_active").notNull().default(true),
    isFeatured: boolean("is_featured").notNull().default(false),
    sortOrder: integer("sort_order").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("idx_menu_items_category_id").on(table.categoryId),
    index("idx_menu_items_is_active").on(table.isActive),
    index("idx_menu_items_slug").on(table.slug),
  ]
);

// ==========================================
// 4. CARTS
// ==========================================
export const carts = pgTable(
  "carts",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id").references(() => profiles.id, {
      onDelete: "cascade",
    }),
    sessionId: text("session_id"), // For guest checkout
    menuItemId: uuid("menu_item_id")
      .notNull()
      .references(() => menuItems.id, { onDelete: "cascade" }),
    qty: integer("qty").notNull().default(1),
    notes: text("notes"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    unique("uq_carts_user_menu").on(table.userId, table.menuItemId),
    unique("uq_carts_session_menu").on(table.sessionId, table.menuItemId),
    index("idx_carts_user_id").on(table.userId),
    index("idx_carts_session_id").on(table.sessionId),
  ]
);

// ==========================================
// 5. ORDERS
// ==========================================
export const orders = pgTable(
  "orders",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    orderNumber: text("order_number").notNull().unique(), // ROMS-YYYYMMDD-XXXX
    userId: uuid("user_id").references(() => profiles.id, {
      onDelete: "set null",
    }),
    customerName: text("customer_name").notNull(),
    customerPhone: text("customer_phone").notNull(),
    notes: text("notes"),
    orderType: text("order_type", { enum: ["online", "dine_in", "takeaway"] })
      .notNull()
      .default("online"),
    status: text("status", {
      enum: ["pending_payment", "paid", "processing", "completed", "cancelled"],
    })
      .notNull()
      .default("pending_payment"),
    subtotal: numeric("subtotal", { precision: 12, scale: 2 }).notNull(),
    discountAmount: numeric("discount_amount", { precision: 12, scale: 2 })
      .notNull()
      .default("0.00"),
    taxAmount: numeric("tax_amount", { precision: 12, scale: 2 })
      .notNull()
      .default("0.00"),
    totalAmount: numeric("total_amount", { precision: 12, scale: 2 }).notNull(),
    cancelReason: text("cancel_reason"),
    cancelledBy: uuid("cancelled_by").references(() => profiles.id),
    cancelledAt: timestamp("cancelled_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("idx_orders_user_id").on(table.userId),
    index("idx_orders_status").on(table.status),
    index("idx_orders_created_at").on(table.createdAt),
    index("idx_orders_order_number").on(table.orderNumber),
  ]
);

// ==========================================
// 6. ORDER ITEMS
// ==========================================
export const orderItems = pgTable(
  "order_items",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    orderId: uuid("order_id")
      .notNull()
      .references(() => orders.id, { onDelete: "cascade" }),
    menuItemId: uuid("menu_item_id").references(() => menuItems.id, {
      onDelete: "set null",
    }),
    menuItemName: text("menu_item_name").notNull(), // Snapshot
    menuItemPrice: numeric("menu_item_price", {
      precision: 12,
      scale: 2,
    }).notNull(), // Snapshot
    qty: integer("qty").notNull(),
    subtotal: numeric("subtotal", { precision: 12, scale: 2 }).notNull(),
    notes: text("notes"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("idx_order_items_order_id").on(table.orderId),
  ]
);

// ==========================================
// 7. PAYMENTS
// ==========================================
export const payments = pgTable(
  "payments",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    orderId: uuid("order_id")
      .notNull()
      .unique()
      .references(() => orders.id, { onDelete: "cascade" }),
    provider: text("provider", { enum: ["midtrans", "xendit", "duitku"] })
      .notNull()
      .default("midtrans"),
    transactionId: text("transaction_id").unique(), // Provider transaction ID
    snapToken: text("snap_token"),
    paymentType: text("payment_type"),
    status: text("status", {
      enum: ["pending", "paid", "failed", "expired", "refunded"],
    })
      .notNull()
      .default("pending"),
    amount: numeric("amount", { precision: 12, scale: 2 }).notNull(),
    rawResponse: jsonb("raw_response"),
    paidAt: timestamp("paid_at", { withTimezone: true }),
    expiredAt: timestamp("expired_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("idx_payments_order_id").on(table.orderId),
    index("idx_payments_transaction_id").on(table.transactionId),
  ]
);

// ==========================================
// 8. NOTIFICATIONS
// ==========================================
export const notifications = pgTable(
  "notifications",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id").references(() => profiles.id, {
      onDelete: "cascade",
    }),
    title: text("title").notNull(),
    body: text("body").notNull(),
    type: text("type", {
      enum: [
        "order_paid",
        "order_processing",
        "order_completed",
        "order_cancelled",
        "system",
      ],
    }).notNull(),
    referenceId: uuid("reference_id"), // e.g. orderId
    isRead: boolean("is_read").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("idx_notifications_user_id").on(table.userId),
    index("idx_notifications_is_read").on(table.isRead),
  ]
);

// ==========================================
// 9. DISCOUNT CODES
// ==========================================
export const discountCodes = pgTable(
  "discount_codes",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    code: text("code").notNull().unique(),
    description: text("description"),
    discountType: text("discount_type", { enum: ["percentage", "fixed"] }).notNull(),
    discountValue: numeric("discount_value", {
      precision: 12,
      scale: 2,
    }).notNull(),
    minOrder: numeric("min_order", { precision: 12, scale: 2 })
      .notNull()
      .default("0.00"),
    maxDiscount: numeric("max_discount", { precision: 12, scale: 2 }), // Cap for percentage discount
    usageLimit: integer("usage_limit"),
    usageCount: integer("usage_count").notNull().default(0),
    isActive: boolean("is_active").notNull().default(true),
    startsAt: timestamp("starts_at", { withTimezone: true }),
    expiresAt: timestamp("expires_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  }
);

// ==========================================
// 10. ACTIVITY LOGS
// ==========================================
export const activityLogs = pgTable(
  "activity_logs",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id").references(() => profiles.id, {
      onDelete: "set null",
    }),
    action: text("action").notNull(), // e.g. 'menu.create', 'order.update_status'
    entityType: text("entity_type"), // 'order', 'menu_item', 'user', etc.
    entityId: uuid("entity_id"),
    description: text("description"),
    metadata: jsonb("metadata"),
    ipAddress: text("ip_address"),
    userAgent: text("user_agent"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("idx_activity_logs_user_id").on(table.userId),
    index("idx_activity_logs_created_at").on(table.createdAt),
    index("idx_activity_logs_action").on(table.action),
  ]
);

// ==========================================
// DB RELATIONS (TypeScript/Drizzle Level)
// ==========================================

export const profilesRelations = relations(profiles, ({ many }) => ({
  carts: many(carts),
  orders: many(orders),
  notifications: many(notifications),
  activityLogs: many(activityLogs),
}));

export const categoriesRelations = relations(categories, ({ many }) => ({
  menuItems: many(menuItems),
}));

export const menuItemsRelations = relations(menuItems, ({ one, many }) => ({
  category: one(categories, {
    fields: [menuItems.categoryId],
    references: [categories.id],
  }),
  carts: many(carts),
  orderItems: many(orderItems),
}));

export const cartsRelations = relations(carts, ({ one }) => ({
  user: one(profiles, {
    fields: [carts.userId],
    references: [profiles.id],
  }),
  menuItem: one(menuItems, {
    fields: [carts.menuItemId],
    references: [menuItems.id],
  }),
}));

export const ordersRelations = relations(orders, ({ one, many }) => ({
  user: one(profiles, {
    fields: [orders.userId],
    references: [profiles.id],
  }),
  cancelledByUser: one(profiles, {
    fields: [orders.cancelledBy],
    references: [profiles.id],
  }),
  orderItems: many(orderItems),
  payment: one(payments),
}));

export const orderItemsRelations = relations(orderItems, ({ one }) => ({
  order: one(orders, {
    fields: [orderItems.orderId],
    references: [orders.id],
  }),
  menuItem: one(menuItems, {
    fields: [orderItems.menuItemId],
    references: [menuItems.id],
  }),
}));

export const paymentsRelations = relations(payments, ({ one }) => ({
  order: one(orders, {
    fields: [payments.orderId],
    references: [orders.id],
  }),
}));

export const notificationsRelations = relations(notifications, ({ one }) => ({
  user: one(profiles, {
    fields: [notifications.userId],
    references: [profiles.id],
  }),
}));

export const activityLogsRelations = relations(activityLogs, ({ one }) => ({
  user: one(profiles, {
    fields: [activityLogs.userId],
    references: [profiles.id],
  }),
}));
