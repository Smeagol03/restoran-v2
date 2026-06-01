# PRD — Restaurant Order Management System (ROMS) v2.0

> **Catatan untuk AI Agent (Cursor / Claude Code)**
> Dokumen ini adalah sumber kebenaran tunggal untuk seluruh proyek. Ikuti semua konvensi dan arsitektur yang tercantum di sini sebelum menulis kode apa pun. Selalu baca ulang bagian yang relevan sebelum mengimplementasikan setiap fitur.

---

## Daftar Isi

1. [Ringkasan Proyek](#1-ringkasan-proyek)
2. [Objectives & Success Metrics](#2-objectives--success-metrics)
3. [Technology Stack](#3-technology-stack)
4. [Arsitektur Sistem](#4-arsitektur-sistem)
5. [User Roles & Permissions](#5-user-roles--permissions)
6. [User Flows](#6-user-flows)
7. [Database Design](#7-database-design)
8. [Edge Functions](#8-edge-functions)
9. [State Management Strategy](#9-state-management-strategy)
10. [Fitur Detail (MVP)](#10-fitur-detail-mvp)
11. [Keamanan](#11-keamanan)
12. [Error Handling & Resilience](#12-error-handling--resilience)
13. [Performance & Optimasi](#13-performance--optimasi)
14. [Development Roadmap](#14-development-roadmap)
15. [Konvensi Koding](#15-konvensi-koding)
16. [Struktur Folder](#16-struktur-folder)
17. [Environment Variables](#17-environment-variables)
18. [Rekomendasi Tambahan](#18-rekomendasi-tambahan)
19. [Future Roadmap V2](#19-future-roadmap-v2)

---

## 1. Ringkasan Proyek

**Nama Produk:** Restaurant Order Management System (ROMS)

**Versi:** 2.0 — Production-Ready Web Application

**Deskripsi:**
Aplikasi web restoran modern yang menghubungkan pelanggan dengan sistem operasional restoran secara real-time. Pelanggan dapat menjelajahi menu, memesan, dan membayar secara online. Staf dan manajemen mendapatkan dashboard operasional untuk mengelola menu, memproses pesanan, dan memantau performa bisnis.

**Target Pengguna:**

- Pelanggan yang ingin memesan makanan secara online (takeaway / pre-order)
- Kasir dan staf yang memproses pesanan
- Manajer yang memantau operasional harian
- Admin yang mengelola seluruh sistem

---

## 2. Objectives & Success Metrics

### Business Objectives

- Digitalisasi proses pemesanan untuk mengurangi human error
- Meningkatkan revenue melalui kanal online 24/7
- Menyediakan data penjualan real-time untuk pengambilan keputusan

### Success Metrics

| Kategori  | Metrik                        | Target   |
| --------- | ----------------------------- | -------- |
| Business  | Checkout Conversion Rate      | > 85%    |
| Business  | Payment Success Rate          | > 95%    |
| Business  | Order Accuracy Rate           | > 99%    |
| Technical | API Response Time (P95)       | < 500ms  |
| Technical | Uptime                        | > 99.5%  |
| Technical | Core Web Vitals (LCP)         | < 2.5s   |
| Security  | Zero Critical Vulnerabilities | 100%     |
| UX        | Mobile Usability Score        | > 90/100 |

---

## 3. Technology Stack

### Frontend

| Layer         | Teknologi       | Kegunaan                                                    |
| ------------- | --------------- | ----------------------------------------------------------- |
| Build Tool    | Vite            | Bundler & Dev Server                                        |
| Framework     | React           | UI Component Framework                                      |
| Language      | TypeScript      | Type Safety                                                 |
| Styling       | Tailwind CSS    | Utility-First CSS                                           |
| Routing       | React Router    | Client-Side Navigation                                      |
| Server State  | TanStack Query  | Data Fetching & Caching                                     |
| Validation    | Zod             | Schema Validation                                           |
| Notifications | Sonner          | Toast Notifications                                         |
| Icons         | Lucide React    | Icon Library                                                |
| Date          | date-fns        | Date Formatting                                             |
| Form          | React Hook Form | Form State Management                                       |
| UI Components | Shadcn/ui       | Accessible Component Library (berbasis Radix UI + Tailwind) |

### Backend (Supabase)

| Service            | Kegunaan                               |
| ------------------ | -------------------------------------- |
| PostgreSQL         | Primary Database                       |
| Auth               | Authentication & Session Management    |
| Storage            | File & Image Uploads                   |
| Realtime           | Live Order Status Updates              |
| Edge Functions     | Server-side Logic & Webhook Processing |
| Row Level Security | Fine-grained Access Control            |

### ORM & Migration

| Teknologi   | Kegunaan                    |
| ----------- | --------------------------- |
| Drizzle ORM | Type-safe Query Builder     |
| Drizzle Kit | Schema Migration Management |

> **Catatan untuk AI Agent:** Gunakan Drizzle ORM hanya sebagai query builder di Edge Functions. Untuk operasi dari frontend, tetap gunakan Supabase JS Client agar RLS tetap aktif dan terjaga.

### Payment Gateway

| Provider | Status      | Kegunaan                                |
| -------- | ----------- | --------------------------------------- |
| Midtrans | **Primary** | QRIS, E-Wallet, Bank Transfer, VA       |
| Xendit   | Fallback    | Alternatif jika Midtrans tidak tersedia |
| Duitku   | Fallback    | Alternatif lokal                        |

### Infrastructure & Deployment

| Layer                 | Platform                          |
| --------------------- | --------------------------------- |
| Frontend              | Vercel                            |
| Backend               | Supabase Cloud                    |
| CDN (Assets)          | Supabase Storage CDN / Cloudflare |
| Domain                | Custom Domain via Vercel          |
| Monitoring (Opsional) | Sentry                            |
| Code Quality (Lokal)  | Husky + lint-staged               |

---

## 4. Arsitektur Sistem

### High-Level Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                      CLIENT LAYER                           │
│   Browser (React + Vite)  ←→  Supabase Realtime (WS)       │
└────────────────────────┬────────────────────────────────────┘
                         │ HTTPS / WSS
┌────────────────────────▼────────────────────────────────────┐
│                    SUPABASE LAYER                           │
│                                                             │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌───────────┐  │
│  │   Auth   │  │PostgREST │  │ Storage  │  │  Realtime │  │
│  └──────────┘  └────┬─────┘  └──────────┘  └───────────┘  │
│                     │                                       │
│  ┌──────────────────▼──────────────────────────────────┐   │
│  │              PostgreSQL (+ RLS)                     │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                             │
│  ┌─────────────────────────────────────────────────────┐   │
│  │              Edge Functions (Deno)                  │   │
│  │  - create-payment  - payment-webhook                │   │
│  │  - create-order    - send-notification              │   │
│  └──────────────────────┬──────────────────────────────┘   │
└─────────────────────────┼───────────────────────────────────┘
                          │ HTTPS
        ┌─────────────────▼──────────────┐
        │       EXTERNAL SERVICES        │
        │   Midtrans  │  Email/WhatsApp  │
        └────────────────────────────────┘
```

### Data Flow: Customer Order

```
Customer → Menu Page → Add to Cart (LocalStorage/Context)
         → Checkout → Input Data → Create Order (DB)
         → Create Payment Transaction (Edge Function → Midtrans)
         → Redirect to Midtrans Payment Page
         → Customer Pays
         → Midtrans sends Webhook → Edge Function validates signature
         → Update Order & Payment Status (DB)
         → Supabase Realtime notifies frontend
         → Customer sees "Pembayaran Berhasil"
         → Cashier menerima pesanan baru di dashboard
```

### Request Routing Strategy

```
Frontend → Supabase JS Client (untuk operasi yang butuh RLS)
        → Edge Functions      (untuk operasi server-side sensitif:
                               payment, webhook, kalkulasi harga server-side)
```

---

## 5. User Roles & Permissions

### Role Matrix

| Fitur                 | Customer | Cashier | Manager | Admin |
| --------------------- | :------: | :-----: | :-----: | :---: |
| Lihat Menu (publik)   |    ✅    |   ✅    |   ✅    |  ✅   |
| Buat Pesanan          |    ✅    |   ✅    |   ✅    |  ✅   |
| Bayar Online          |    ✅    |   ✅    |   ✅    |  ✅   |
| Lihat Pesanan Sendiri |    ✅    |    —    |    —    |  ✅   |
| Lihat Semua Pesanan   |    ❌    |   ✅    |   ✅    |  ✅   |
| Update Status Pesanan |    ❌    |   ✅    |   ✅    |  ✅   |
| CRUD Menu             |    ❌    |   ❌    |   ✅    |  ✅   |
| CRUD Kategori         |    ❌    |   ❌    |   ✅    |  ✅   |
| Lihat Laporan         |    ❌    |   ❌    |   ✅    |  ✅   |
| Kelola User           |    ❌    |   ❌    |   ❌    |  ✅   |
| Lihat Audit Log       |    ❌    |   ❌    |   ✅    |  ✅   |
| Konfigurasi Sistem    |    ❌    |   ❌    |   ❌    |  ✅   |

### Role Hierarchy

```
Admin
  └── Manager
        └── Cashier
              └── Customer (default setelah register)
```

---

## 6. User Flows

### 6.1 Customer — Full Order Flow

```
[Landing / Menu Page]
  │
  ├── Browse Menu (filter kategori, search)
  │     └── Klik item → Lihat Detail (foto, deskripsi, harga, stok)
  │
  ├── Tambah ke Cart
  │     └── Cart Drawer/Modal: tambah, kurangi, hapus, lihat subtotal
  │
  ├── Klik "Checkout"
  │     ├── (Guest) Isi: nama, nomor HP, catatan pesanan
  │     └── (Login) Data otomatis terisi dari profil
  │
  ├── Review Pesanan (item, qty, harga, total)
  │
  ├── Pilih Metode Pembayaran (QRIS, E-Wallet, Bank Transfer, VA)
  │
  ├── Klik "Bayar Sekarang"
  │     └── Edge Function: buat order di DB + buat transaksi Midtrans
  │           └── Redirect ke halaman pembayaran Midtrans / Snap
  │
  ├── [Pembayaran Berhasil]
  │     └── Midtrans webhook → Edge Function → update DB
  │           └── Redirect ke /orders/{id} — Order Tracking Page
  │
  └── [Order Tracking]
        └── Status real-time via Supabase Realtime:
            Menunggu Pembayaran → Dibayar → Diproses → Selesai / Dibatalkan
```

### 6.2 Cashier — Order Processing Flow

```
[Cashier Dashboard]
  │
  ├── Notifikasi pesanan baru masuk (Realtime)
  │
  ├── Lihat daftar pesanan aktif (status: Dibayar, Diproses)
  │
  ├── Klik pesanan → Lihat detail (item, qty, catatan pelanggan)
  │
  ├── Update status: Dibayar → Diproses
  │
  └── Update status: Diproses → Selesai (atau Dibatalkan + alasan)
```

### 6.3 Admin — Menu Management Flow

```
[Menu Management]
  │
  ├── Lihat semua menu (dengan filter, search, sort)
  │
  ├── Tambah Menu Baru:
  │     - Upload gambar (Supabase Storage)
  │     - Isi: nama, deskripsi, harga, kategori, stok, status aktif
  │
  ├── Edit Menu (semua field)
  │
  └── Nonaktifkan / Hapus Menu (soft delete)
```

### 6.4 Payment Webhook Flow (Kritis)

```
Midtrans POST /edge-functions/payment-webhook
  │
  ├── [1] Verifikasi signature key (HMAC-SHA512)
  │     └── GAGAL → return 401, log ke activity_logs, STOP
  │
  ├── [2] Idempotency check — apakah transaction_id sudah diproses?
  │     └── SUDAH → return 200 (acknowledge), STOP
  │
  ├── [3] Parse payload: order_id, transaction_status, payment_type
  │
  ├── [4] Map status Midtrans → status internal:
  │     - settlement / capture → 'paid'
  │     - pending → 'pending_payment'
  │     - cancel / expire / deny → 'cancelled'
  │
  ├── [5] Update tabel orders & payments (dalam satu transaksi DB)
  │
  ├── [6] Jika 'paid' → trigger notifikasi ke cashier (via Realtime broadcast)
  │
  └── [7] Return 200 OK segera (jangan tunggu proses notifikasi)
```

---

## 7. Database Design

### 7.1 Skema Lengkap

#### Table: `profiles`

```sql
id              UUID    PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE
email           TEXT    NOT NULL UNIQUE
full_name       TEXT
phone           TEXT
role            TEXT    NOT NULL DEFAULT 'customer'
                        CHECK (role IN ('customer','cashier','manager','admin'))
avatar_url      TEXT
is_active       BOOLEAN NOT NULL DEFAULT TRUE
created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
```

#### Table: `categories`

```sql
id              UUID    PRIMARY KEY DEFAULT gen_random_uuid()
name            TEXT    NOT NULL UNIQUE
slug            TEXT    NOT NULL UNIQUE
description     TEXT
image_url       TEXT
sort_order      INTEGER NOT NULL DEFAULT 0
is_active       BOOLEAN NOT NULL DEFAULT TRUE
created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
```

#### Table: `menu_items`

```sql
id              UUID    PRIMARY KEY DEFAULT gen_random_uuid()
category_id     UUID    REFERENCES categories(id) ON DELETE SET NULL
name            TEXT    NOT NULL
slug            TEXT    NOT NULL UNIQUE
description     TEXT
price           NUMERIC(12,2) NOT NULL CHECK (price >= 0)
image_url       TEXT
stock           INTEGER NOT NULL DEFAULT -1
                -- -1 = unlimited, 0 = habis, > 0 = terbatas
is_active       BOOLEAN NOT NULL DEFAULT TRUE
is_featured     BOOLEAN NOT NULL DEFAULT FALSE
sort_order      INTEGER NOT NULL DEFAULT 0
created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
```

#### Table: `carts`

> Cart disimpan di DB untuk konsistensi antar device (bukan hanya localStorage)

```sql
id              UUID    PRIMARY KEY DEFAULT gen_random_uuid()
user_id         UUID    REFERENCES auth.users(id) ON DELETE CASCADE
session_id      TEXT    -- untuk guest checkout
menu_item_id    UUID    REFERENCES menu_items(id) ON DELETE CASCADE
qty             INTEGER NOT NULL DEFAULT 1 CHECK (qty > 0)
notes           TEXT    -- catatan per item (misal: "tanpa sambal")
created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()

UNIQUE (user_id, menu_item_id)
UNIQUE (session_id, menu_item_id)
```

#### Table: `orders`

```sql
id              UUID    PRIMARY KEY DEFAULT gen_random_uuid()
order_number    TEXT    NOT NULL UNIQUE
                -- format: ROMS-YYYYMMDD-XXXX (generated di Edge Function)
user_id         UUID    REFERENCES auth.users(id) ON DELETE SET NULL
customer_name   TEXT    NOT NULL
customer_phone  TEXT    NOT NULL
notes           TEXT
order_type      TEXT    NOT NULL DEFAULT 'online'
                        CHECK (order_type IN ('online','dine_in','takeaway'))
status          TEXT    NOT NULL DEFAULT 'pending_payment'
                        CHECK (status IN (
                          'pending_payment', 'paid', 'processing',
                          'completed', 'cancelled'
                        ))
subtotal        NUMERIC(12,2) NOT NULL
discount_amount NUMERIC(12,2) NOT NULL DEFAULT 0
tax_amount      NUMERIC(12,2) NOT NULL DEFAULT 0
total_amount    NUMERIC(12,2) NOT NULL
cancel_reason   TEXT
cancelled_by    UUID    REFERENCES auth.users(id)
cancelled_at    TIMESTAMPTZ
created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
```

#### Table: `order_items`

```sql
id              UUID    PRIMARY KEY DEFAULT gen_random_uuid()
order_id        UUID    NOT NULL REFERENCES orders(id) ON DELETE CASCADE
menu_item_id    UUID    REFERENCES menu_items(id) ON DELETE SET NULL
menu_item_name  TEXT    NOT NULL -- snapshot nama saat order dibuat
menu_item_price NUMERIC(12,2) NOT NULL -- snapshot harga saat order dibuat
qty             INTEGER NOT NULL CHECK (qty > 0)
subtotal        NUMERIC(12,2) NOT NULL
notes           TEXT
created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
```

> **Penting:** `menu_item_name` dan `menu_item_price` adalah snapshot — menyimpan data item pada saat order dibuat. Jika harga atau nama menu berubah di kemudian hari, histori order tetap akurat.

#### Table: `payments`

```sql
id                  UUID    PRIMARY KEY DEFAULT gen_random_uuid()
order_id            UUID    NOT NULL UNIQUE REFERENCES orders(id) ON DELETE CASCADE
provider            TEXT    NOT NULL DEFAULT 'midtrans'
                            CHECK (provider IN ('midtrans','xendit','duitku'))
transaction_id      TEXT    UNIQUE -- ID dari payment provider
snap_token          TEXT    -- Midtrans Snap Token
payment_type        TEXT    -- qris, gopay, bank_transfer, dll
status              TEXT    NOT NULL DEFAULT 'pending'
                            CHECK (status IN (
                              'pending','paid','failed','expired','refunded'
                            ))
amount              NUMERIC(12,2) NOT NULL
raw_response        JSONB   -- raw response dari payment provider (untuk audit)
paid_at             TIMESTAMPTZ
expired_at          TIMESTAMPTZ
created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
```

#### Table: `notifications`

```sql
id              UUID    PRIMARY KEY DEFAULT gen_random_uuid()
user_id         UUID    REFERENCES auth.users(id) ON DELETE CASCADE
title           TEXT    NOT NULL
body            TEXT    NOT NULL
type            TEXT    NOT NULL
                        CHECK (type IN (
                          'order_paid', 'order_processing',
                          'order_completed', 'order_cancelled', 'system'
                        ))
reference_id    UUID    -- order_id atau entity lain yang relevan
is_read         BOOLEAN NOT NULL DEFAULT FALSE
created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
```

#### Table: `discount_codes`

```sql
id              UUID    PRIMARY KEY DEFAULT gen_random_uuid()
code            TEXT    NOT NULL UNIQUE
description     TEXT
discount_type   TEXT    NOT NULL CHECK (discount_type IN ('percentage','fixed'))
discount_value  NUMERIC(12,2) NOT NULL
min_order       NUMERIC(12,2) NOT NULL DEFAULT 0
max_discount    NUMERIC(12,2)  -- cap untuk discount type percentage
usage_limit     INTEGER        -- NULL = unlimited
usage_count     INTEGER NOT NULL DEFAULT 0
is_active       BOOLEAN NOT NULL DEFAULT TRUE
starts_at       TIMESTAMPTZ
expires_at      TIMESTAMPTZ
created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
```

#### Table: `activity_logs`

```sql
id              UUID    PRIMARY KEY DEFAULT gen_random_uuid()
user_id         UUID    REFERENCES auth.users(id) ON DELETE SET NULL
action          TEXT    NOT NULL
                        -- e.g. 'menu.create', 'order.update_status',
                        --      'payment.webhook_received'
entity_type     TEXT    -- 'order', 'menu_item', 'user', dll
entity_id       UUID
description     TEXT
metadata        JSONB   -- additional context
ip_address      TEXT
user_agent      TEXT
created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
```

### 7.2 Database Indexes

```sql
-- Orders
CREATE INDEX idx_orders_user_id ON orders(user_id);
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_orders_created_at ON orders(created_at DESC);
CREATE INDEX idx_orders_order_number ON orders(order_number);

-- Order Items
CREATE INDEX idx_order_items_order_id ON order_items(order_id);

-- Payments
CREATE INDEX idx_payments_order_id ON payments(order_id);
CREATE INDEX idx_payments_transaction_id ON payments(transaction_id);

-- Menu Items
CREATE INDEX idx_menu_items_category_id ON menu_items(category_id);
CREATE INDEX idx_menu_items_is_active ON menu_items(is_active);
CREATE INDEX idx_menu_items_slug ON menu_items(slug);

-- Carts
CREATE INDEX idx_carts_user_id ON carts(user_id);
CREATE INDEX idx_carts_session_id ON carts(session_id);

-- Notifications
CREATE INDEX idx_notifications_user_id ON notifications(user_id);
CREATE INDEX idx_notifications_is_read ON notifications(is_read);

-- Activity Logs
CREATE INDEX idx_activity_logs_user_id ON activity_logs(user_id);
CREATE INDEX idx_activity_logs_created_at ON activity_logs(created_at DESC);
CREATE INDEX idx_activity_logs_action ON activity_logs(action);
```

### 7.3 PostgreSQL Triggers

```sql
-- Auto-update updated_at
CREATE OR REPLACE FUNCTION trigger_set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply ke semua table yang punya updated_at
CREATE TRIGGER set_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION trigger_set_updated_at();
-- (repeat untuk: categories, menu_items, carts, orders, payments, discount_codes)

-- Auto-create profile setelah user register
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, role)
  VALUES (
    NEW.id,
    NEW.email,
    NEW.raw_user_meta_data->>'full_name',
    'customer'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();
```

### 7.4 Row Level Security (RLS) Policies

```sql
-- === PROFILES ===
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- User bisa lihat & update profil sendiri
CREATE POLICY "profiles: owner access"
  ON profiles FOR ALL
  USING (auth.uid() = id);

-- Admin bisa lihat semua profil
CREATE POLICY "profiles: admin read all"
  ON profiles FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM profiles p
      WHERE p.id = auth.uid() AND p.role = 'admin'
    )
  );

-- === MENU ITEMS (publik bisa baca yang aktif) ===
ALTER TABLE menu_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "menu_items: public read active"
  ON menu_items FOR SELECT
  USING (is_active = TRUE);

CREATE POLICY "menu_items: staff full access"
  ON menu_items FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM profiles p
      WHERE p.id = auth.uid()
      AND p.role IN ('admin', 'manager')
    )
  );

-- === ORDERS ===
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;

-- Customer hanya bisa lihat pesanan sendiri
CREATE POLICY "orders: customer own orders"
  ON orders FOR SELECT
  USING (user_id = auth.uid());

-- Staff bisa lihat semua pesanan
CREATE POLICY "orders: staff read all"
  ON orders FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM profiles p
      WHERE p.id = auth.uid()
      AND p.role IN ('cashier', 'manager', 'admin')
    )
  );

-- Staff (cashier ke atas) bisa update status
CREATE POLICY "orders: staff update status"
  ON orders FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM profiles p
      WHERE p.id = auth.uid()
      AND p.role IN ('cashier', 'manager', 'admin')
    )
  );

-- === CARTS ===
ALTER TABLE carts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "carts: owner access"
  ON carts FOR ALL
  USING (user_id = auth.uid() OR session_id IS NOT NULL);

-- === NOTIFICATIONS ===
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "notifications: owner read"
  ON notifications FOR SELECT
  USING (user_id = auth.uid());

CREATE POLICY "notifications: staff read order notifications"
  ON notifications FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM profiles p
      WHERE p.id = auth.uid()
      AND p.role IN ('cashier', 'manager', 'admin')
    )
  );
```

### 7.5 ERD (Simplified)

```
auth.users (Supabase)
     │ 1
     │ ──── profiles (1:1)
     │ ──── orders (1:N)
     │ ──── carts (1:N)
     │ ──── notifications (1:N)
     │ ──── activity_logs (1:N)

categories
     │ 1
     └──── menu_items (1:N)

orders
     │ 1
     ├──── order_items (1:N) ──── menu_items (N:1)
     └──── payments (1:1)

discount_codes (M:N dengan orders melalui field discount_code_id di orders)
```

---

## 8. Edge Functions

Semua Edge Function ditulis di TypeScript (Deno runtime). Letakkan di `supabase/functions/`.

### 8.1 `create-order`

**Trigger:** POST dari frontend saat customer klik "Bayar Sekarang"

**Responsibilities:**

- Validasi input (Zod)
- Verifikasi stok item
- Hitung ulang total harga di server (jangan percaya total dari frontend)
- Validasi & apply discount code
- Buat record `orders` dan `order_items` dalam satu transaksi DB
- Kurangi stok `menu_items` (jika stock > 0)
- Hapus cart user
- Panggil `create-payment` secara internal

### 8.2 `create-payment`

**Trigger:** Dipanggil oleh `create-order` atau saat user retry payment

**Responsibilities:**

- Generate `order_number` unik: format `ROMS-{YYYYMMDD}-{4_digit_random}`
- Panggil Midtrans API untuk membuat transaksi dan mendapatkan `snap_token`
- Simpan `snap_token` dan `expired_at` ke tabel `payments`
- Return `snap_token` ke frontend

### 8.3 `payment-webhook`

**Trigger:** POST dari Midtrans setelah transaksi selesai

**Tanpa JWT validation** (set `--no-verify-jwt` saat deploy)

**Responsibilities:**

1. Verifikasi signature: `SHA512(order_id + status_code + gross_amount + MIDTRANS_SERVER_KEY)` harus sama dengan `signature_key` dari payload
2. Idempotency check: jika `transaction_id` sudah ada di `payments` dengan status final, return 200 langsung
3. Map status Midtrans ke status internal
4. Update `orders.status` dan `payments.status` dalam satu transaksi DB
5. Simpan `raw_response` ke `payments.raw_response` untuk audit trail
6. Insert notifikasi ke tabel `notifications`
7. Broadcast event ke Supabase Realtime channel `order:{order_id}`
8. Log ke `activity_logs`
9. Return 200 segera (proses async di background jika perlu)

### 8.4 `get-dashboard-stats`

**Trigger:** GET dari Manager/Admin dashboard

**Responsibilities:**

- Aggregate query: total orders, total revenue, orders per status hari ini
- Hitung perbandingan dengan hari/minggu sebelumnya
- Return JSON stats yang sudah di-format

---

## 9. State Management Strategy

### Prinsip Utama

> **TanStack Query sebagai lapisan utama.** Supabase Realtime hanya digunakan untuk men-trigger `invalidateQueries` — bukan untuk menggantikan cache TanStack Query.

### Pattern yang Digunakan

```typescript
// 1. Query Key Factory (buat file: src/lib/queryKeys.ts)
export const queryKeys = {
  menus: {
    all: ["menus"] as const,
    list: (filters?: MenuFilters) => ["menus", "list", filters] as const,
    detail: (id: string) => ["menus", "detail", id] as const,
  },
  orders: {
    all: ["orders"] as const,
    list: (filters?: OrderFilters) => ["orders", "list", filters] as const,
    detail: (id: string) => ["orders", "detail", id] as const,
    myOrders: (userId: string) => ["orders", "mine", userId] as const,
  },
  cart: {
    items: (userId?: string, sessionId?: string) =>
      ["cart", userId ?? sessionId] as const,
  },
  dashboard: {
    stats: (period: string) => ["dashboard", "stats", period] as const,
  },
};

// 2. Realtime + TanStack Query Pattern (untuk order tracking)
function useOrderRealtime(orderId: string) {
  const queryClient = useQueryClient();

  useEffect(() => {
    const channel = supabase
      .channel(`order:${orderId}`)
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "orders",
          filter: `id=eq.${orderId}`,
        },
        () => {
          // Hanya invalidate — biarkan TanStack Query re-fetch
          queryClient.invalidateQueries({
            queryKey: queryKeys.orders.detail(orderId),
          });
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [orderId, queryClient]);
}
```

### Cart State

Cart state dikombinasikan:

- **Guest:** `localStorage` + sync ke DB via `session_id` (anonymous session)
- **Logged in:** DB via Supabase, di-cache oleh TanStack Query

Saat user login → merge cart guest dengan cart user di DB.

---

## 10. Fitur Detail (MVP)

### 10.1 Customer — Menu & Cart

**Halaman Menu (`/menu`)**

- Grid/list tampilan menu, mobile-first, lazy loading gambar
- Filter kategori (horizontal scroll di mobile)
- Search bar dengan debounce 300ms
- Badge "Habis" untuk item dengan `stock = 0`
- Badge "Unggulan" untuk `is_featured = true`
- Tombol "+ Tambah" langsung di card
- Cart mini-indicator (jumlah item + total) di header

**Cart Drawer**

- Muncul dari kanan (desktop) / bawah (mobile)
- Bisa ubah qty, hapus item
- Tampil subtotal, estimasi pajak
- Tombol "Lanjut ke Pembayaran"
- Persist ke localStorage untuk guest, ke DB untuk member

### 10.2 Customer — Checkout & Payment

**Halaman Checkout (`/checkout`)**

- Form: nama, nomor HP, tipe pesanan (Dine In / Takeaway), catatan
- Jika login: auto-fill dari profil, bisa edit
- Field kode promo (opsional)
- Order summary dengan breakdown harga
- Pilih metode pembayaran (radio button dengan icon)
- Validasi Zod sebelum submit
- Loading state saat proses order dibuat
- Redirect ke Midtrans Snap (popup atau redirect)

**Order Tracking (`/orders/:id`)**

- Progress bar status pesanan dengan timestamp setiap perubahan
- Detail pesanan lengkap
- Tombol "Hubungi via WhatsApp" (opsional)
- Auto-update real-time via Supabase Realtime
- Jika status `pending_payment` > 30 menit: tampil pesan dan opsi bayar ulang

### 10.3 Cashier Dashboard (`/cashier`)

**Tampilan Pesanan Masuk**

- Tab: Baru (Dibayar), Diproses, Riwayat
- Card pesanan dengan: nomor order, nama pelanggan, item summary, total, waktu
- Badge notifikasi untuk pesanan baru (dengan bunyi opsional)
- Tombol "Proses" dan "Selesaikan" dengan konfirmasi
- Tombol "Batalkan" dengan modal isian alasan
- Filter tanggal, status
- Auto-refresh via Realtime (tidak perlu F5)

### 10.4 Manager Dashboard (`/manager`)

**Statistik Harian**

- Card KPI: Total Pesanan, Revenue, Pesanan Berhasil, Pesanan Dibatalkan
- Perbandingan vs hari sebelumnya (persentase naik/turun)
- Chart: Revenue per jam (line chart), Top 5 Menu (bar chart)
- Tabel recent orders

**Menu Management (`/manager/menu`)**

- Tabel menu dengan kolom: foto (thumbnail), nama, kategori, harga, stok, status
- Tombol toggle aktif/nonaktif langsung dari tabel
- Form tambah/edit menu dengan upload gambar
- Preview gambar sebelum upload
- Validasi ukuran gambar (max 2MB, format JPG/PNG/WEBP)

**Laporan (`/manager/reports`)**

- Filter rentang tanggal
- Export CSV / PDF (opsional di V1.1)
- Tabel transaksi lengkap

### 10.5 Admin Dashboard (`/admin`)

Mencakup semua fitur Manager, ditambah:

- **User Management:** Lihat semua user, ubah role, nonaktifkan akun
- **Kategori Management:** CRUD kategori
- **Kode Promo Management:** CRUD kode promo
- **Audit Log:** Tabel semua aktivitas sistem dengan filter
- **Konfigurasi Pajak:** Set persentase pajak (tersimpan di tabel `settings`)

---

## 11. Keamanan

### 11.1 Authentication

- Supabase Auth dengan email + password
- Email verification wajib (kirim email konfirmasi)
- Session management otomatis oleh Supabase (JWT, refresh token)
- Auto-refresh token sebelum expired
- Proteksi route: gunakan `<ProtectedRoute>` component per role

### 11.2 Authorization (Defense in Depth)

```
Layer 1: React Router — redirect jika tidak punya akses
Layer 2: PostgREST RLS — database-level access control
Layer 3: Edge Functions — validasi ulang di server-side untuk operasi kritis
```

### 11.3 Payment Security

- **Webhook Signature Verification:** Wajib — verifikasi HMAC-SHA512 dari setiap request Midtrans
- **Server-side Price Calculation:** Total harga selalu dihitung ulang di Edge Function, tidak pernah dari input frontend
- **Idempotency:** Setiap webhook diproses hanya sekali berdasarkan `transaction_id`
- **Snap Token Expiry:** Snap token berlaku 24 jam, simpan `expired_at` di DB
- **Secrets:** `MIDTRANS_SERVER_KEY` dan `SUPABASE_SERVICE_ROLE_KEY` hanya tersimpan di Supabase Secrets, tidak pernah di frontend

### 11.4 Input Validation

- **Frontend:** Validasi dengan Zod pada semua form sebelum dikirim
- **Edge Functions:** Validasi ulang dengan Zod sebelum proses DB
- **SQL Injection:** Dijaga otomatis oleh Drizzle ORM (parameterized queries)
- **XSS:** React otomatis escape output; sanitasi input teks jika dirender sebagai HTML
- **File Upload:** Validasi tipe (MIME type check), ukuran maks 2MB, rename file dengan UUID

### 11.5 Security Headers

Konfigurasi di `vercel.json`:

```json
{
  "headers": [
    {
      "source": "/(.*)",
      "headers": [
        { "key": "X-Content-Type-Options", "value": "nosniff" },
        { "key": "X-Frame-Options", "value": "DENY" },
        { "key": "X-XSS-Protection", "value": "1; mode=block" },
        {
          "key": "Referrer-Policy",
          "value": "strict-origin-when-cross-origin"
        },
        {
          "key": "Permissions-Policy",
          "value": "camera=(), microphone=(), geolocation=()"
        },
        {
          "key": "Content-Security-Policy",
          "value": "default-src 'self'; script-src 'self' 'unsafe-inline' https://app.midtrans.com; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https://*.supabase.co; connect-src 'self' https://*.supabase.co wss://*.supabase.co https://api.midtrans.com;"
        }
      ]
    }
  ]
}
```

### 11.6 Rate Limiting

Implementasikan di Edge Functions menggunakan Supabase KV atau dalam-memory:

- `create-order`: max 10 request/menit per IP
- `create-payment`: max 5 request/menit per user
- Login endpoint: max 5 attempt/menit per email

### 11.7 CAPTCHA & Anti-Bot

- Gunakan **Cloudflare Turnstile** (gratis, privacy-friendly) di halaman:
  - Register
  - Login (setelah gagal 3x)
  - Checkout (opsional)

### 11.8 Audit Trail

- Semua operasi kritis (buat order, ubah status, ubah role user, hapus menu) dicatat ke `activity_logs`
- Simpan: `user_id`, `action`, `entity_type`, `entity_id`, `ip_address`, `user_agent`, `metadata` (before/after state)
- Log tidak bisa dihapus oleh siapapun kecuali melalui proses retensi data terjadwal

---

## 12. Error Handling & Resilience

### 12.1 Frontend Error Handling

```typescript
// Global Error Boundary untuk React
// src/components/ErrorBoundary.tsx

// TanStack Query: retry strategy
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 2,
      retryDelay: (attempt) => Math.min(1000 * 2 ** attempt, 30000),
      staleTime: 1000 * 60, // 1 menit
    },
    mutations: {
      retry: 1,
    },
  },
});
```

### 12.2 Edge Function Error Handling

- Semua error harus di-catch dan di-log ke `activity_logs`
- Return HTTP status yang tepat:
  - `400` Bad Request — validasi gagal
  - `401` Unauthorized — signature tidak valid
  - `402` Payment Required — stok habis / harga tidak sesuai
  - `409` Conflict — idempotency (sudah diproses)
  - `500` Internal Server Error — error tidak terduga
- Jangan leak stack trace ke response produksi

### 12.3 Payment Failure Handling

**Skenario gagal bayar:**

| Skenario                       | Penanganan                                                                                                          |
| ------------------------------ | ------------------------------------------------------------------------------------------------------------------- |
| User tutup popup Midtrans      | Order tetap `pending_payment`; user bisa bayar ulang dari halaman order tracking                                    |
| Webhook tidak datang (timeout) | Scheduled job setiap 5 menit cek order `pending_payment` > 30 menit, query ulang ke Midtrans API untuk check status |
| Stok habis saat checkout       | Validasi di `create-order` Edge Function, return error 402 dengan pesan jelas                                       |
| Midtrans down                  | Tampil pesan error yang user-friendly, fallback ke payment gateway alternatif (opsional)                            |

### 12.4 Realtime Disconnection

```typescript
// Implementasikan reconnection logic
supabase
  .channel("orders")
  .on("system", { event: "disconnect" }, () => {
    // Tampil banner "Koneksi terputus, mencoba reconnect..."
    // TanStack Query polling sebagai fallback selama disconnect
  })
  .subscribe();
```

---

## 13. Performance & Optimasi

### 13.1 Frontend Performance

- **Code Splitting:** React lazy + Suspense per route (wajib)
- **Image Optimization:** Gunakan Supabase Storage Transform untuk resize otomatis
  - Thumbnail: `?width=200&height=200&resize=cover`
  - Detail: `?width=800&height=600&resize=contain`
- **List Virtualization:** Gunakan `@tanstack/react-virtual` untuk daftar menu/order yang panjang
- **Debounce Search:** 300ms pada input pencarian
- **Preloading:** Prefetch halaman checkout saat user membuka cart

### 13.2 Database Performance

- Semua foreign key sudah di-index (lihat section 7.2)
- Gunakan `SELECT` dengan kolom spesifik, hindari `SELECT *`
- Pagination wajib untuk semua list endpoint (`LIMIT` + `OFFSET` atau cursor-based)
- Query laporan yang berat: gunakan PostgreSQL materialized views (V1.1+)

### 13.3 Supabase Storage

- Struktur bucket:
  ```
  menu-images/
    {menu_item_id}/original.{ext}
  avatars/
    {user_id}/avatar.{ext}
  ```
- Set cache policy bucket `menu-images` ke `public, max-age=31536000`
- Gunakan Content Delivery Network (CDN) Supabase untuk asset

### 13.4 Build Optimization

```typescript
// vite.config.ts — manual chunking
build: {
  rollupOptions: {
    output: {
      manualChunks: {
        'vendor-react': ['react', 'react-dom', 'react-router-dom'],
        'vendor-query': ['@tanstack/react-query'],
        'vendor-supabase': ['@supabase/supabase-js'],
      }
    }
  }
}
```

---

## 14. Development Roadmap

> Setiap fase harus memiliki semua test dan review sebelum lanjut ke fase berikutnya.
> Perkiraan waktu adalah panduan, bukan batas mutlak.

---

### Phase 0 — Foundation Setup

**Estimasi: 2–3 hari**

**Goals:** Menyiapkan fondasi proyek yang solid, tooling konsisten.

**Tasks:**

- [ ] Buat repository GitHub dengan branch strategy: `main` (production), `develop`, `feature/*`
- [ ] Inisialisasi Vite + React + TypeScript
- [ ] Setup Tailwind CSS dengan konfigurasi tema (warna brand, font)
- [ ] Setup ESLint (eslint-config-airbnb-typescript) + Prettier
- [ ] Setup Husky + lint-staged (pre-commit hook — otomatis jalankan lint setiap `git commit`)
- [ ] Setup Path aliases di `tsconfig.json` dan `vite.config.ts` (`@/` → `src/`)
- [ ] Buat `.env.example` dengan semua env variable yang dibutuhkan
- [ ] Tambahkan script `check` di `package.json`: `"check": "tsc --noEmit && eslint src --ext .ts,.tsx"`
- [ ] Buat `README.md` dengan instruksi setup lokal

**Deliverables:** Project skeleton berjalan, CI hijau, konvensi terbentuk.

---

### Phase 1 — Database & Backend Foundation

**Estimasi: 3–4 hari**

**Goals:** Seluruh struktur backend siap, terpercaya, dan terdokumentasi.

**Tasks:**

- [ ] Setup Supabase project (dev & production — dua project terpisah)
- [ ] Install dan konfigurasi Drizzle ORM + Drizzle Kit
- [ ] Tulis seluruh schema Drizzle (sesuai section 7.1)
- [ ] Generate dan jalankan migrasi awal
- [ ] Buat semua index (section 7.2)
- [ ] Tulis semua PostgreSQL triggers (section 7.3)
- [ ] Implementasikan semua RLS policies (section 7.4)
- [ ] Seed data awal: 3 kategori, 10 menu item, 1 admin user
- [ ] Buat ERD diagram (gunakan dbdiagram.io atau mermaid)
- [ ] Setup Supabase CLI untuk local development

**Deliverables:** Database siap, RLS aktif, seed data tersedia.

---

### Phase 2 — Authentication & Authorization

**Estimasi: 2–3 hari**

**Goals:** Sistem autentikasi aman, guard route per role berfungsi.

**Tasks:**

- [ ] Buat `AuthContext` dan `useAuth` hook
- [ ] Halaman Register dengan email verification
- [ ] Halaman Login
- [ ] Halaman Lupa Password + Reset Password
- [ ] Logout dengan clear cache TanStack Query
- [ ] Buat `<ProtectedRoute>` component dengan prop `allowedRoles`
- [ ] Redirect logic: login → previous page atau role-based default
- [ ] Auto-create profil via trigger (section 7.3)
- [ ] Test: pastikan setiap role tidak bisa akses halaman role lain
- [ ] Setup Cloudflare Turnstile di form login & register

**Deliverables:** Auth berjalan, route protection aktif.

---

### Phase 3 — Menu System (Customer)

**Estimasi: 3–4 hari**

**Goals:** Customer bisa browse menu dengan pengalaman yang mulus.

**Tasks:**

- [ ] Halaman Menu dengan grid responsive
- [ ] Komponen `MenuCard` (foto, nama, harga, stok badge, tombol tambah)
- [ ] Filter kategori (horizontal scroll chips di mobile)
- [ ] Search dengan debounce 300ms
- [ ] Halaman detail menu item (opsional untuk MVP)
- [ ] TanStack Query hooks: `useMenuItems`, `useCategories`
- [ ] Handling loading skeleton & error state
- [ ] Optimistic update saat tambah ke cart
- [ ] Image lazy loading + blur placeholder

**Deliverables:** Menu bisa dijelajahi dengan performa baik.

---

### Phase 4 — Shopping Cart

**Estimasi: 2–3 hari**

**Goals:** Cart berjalan mulus untuk guest dan user login.

**Tasks:**

- [ ] Implementasi cart store (Zustand atau Context + localStorage untuk guest)
- [ ] Sinkronisasi cart guest → DB saat login
- [ ] Komponen `CartDrawer` (slide dari kanan)
- [ ] Update qty, hapus item, kosongkan cart
- [ ] Kalkulasi subtotal, estimasi pajak, total di sisi client
- [ ] Badge counter di header
- [ ] Persistensi cart antara refresh (localStorage untuk guest)
- [ ] Validasi: jika item tidak aktif saat checkout, beri peringatan

**Deliverables:** Cart berfungsi penuh untuk guest dan member.

---

### Phase 5 — Checkout & Order System

**Estimasi: 4–5 hari**

**Goals:** Order bisa dibuat dengan validasi lengkap di server.

**Tasks:**

- [ ] Halaman Checkout dengan React Hook Form + Zod validation
- [ ] Field kode promo dengan validasi ke DB
- [ ] Edge Function `create-order` (validasi stok, hitung harga, buat order + order_items)
- [ ] Edge Function `create-payment` (generate snap token Midtrans)
- [ ] Integrasi Midtrans Snap.js di frontend
- [ ] Halaman Order Tracking dengan progress steps
- [ ] TanStack Query hook: `useOrder`, `useMyOrders`
- [ ] Realtime subscription untuk update status order
- [ ] Handling edge case: stok habis saat checkout, item tidak aktif
- [ ] Email konfirmasi order (via Supabase Edge Function + Resend)

**Deliverables:** Order bisa dibuat, customer bisa tracking.

---

### Phase 6 — Payment Integration (Midtrans)

**Estimasi: 3–4 hari**

**Goals:** Siklus pembayaran end-to-end berjalan dan teruji.

**Tasks:**

- [ ] Edge Function `payment-webhook` dengan signature verification
- [ ] Idempotency handling di webhook
- [ ] Test dengan Midtrans Sandbox semua payment method: QRIS, GoPay, OVO, Bank Transfer, VA BCA/BRI/BNI/Mandiri
- [ ] Handling semua status: `settlement`, `pending`, `cancel`, `expire`, `deny`
- [ ] Update order & payment status di DB
- [ ] Broadcast Realtime setelah status berubah
- [ ] Simulasi webhook failure (retry logic, cek status manual ke Midtrans)
- [ ] Halaman konfirmasi setelah bayar berhasil/gagal
- [ ] Tombol "Bayar Ulang" jika snap token belum expired

**Deliverables:** Siklus pembayaran lengkap, dapat diuji end-to-end.

---

### Phase 7 — Staff Dashboards

**Estimasi: 4–5 hari**

**Goals:** Cashier dan Manager memiliki antarmuka operasional yang efisien.

**Tasks:**

- [ ] **Cashier Dashboard:** tampilan pesanan aktif, update status (Proses, Selesai, Batal), notifikasi Realtime pesanan baru
- [ ] **Manager Dashboard:** statistik harian (card KPI), chart revenue (Recharts), tabel recent orders
- [ ] **Menu Management:** CRUD menu item, upload gambar ke Supabase Storage, toggle aktif/nonaktif
- [ ] **Kategori Management:** CRUD kategori
- [ ] **Admin User Management:** lihat semua user, ubah role, nonaktifkan akun
- [ ] **Kode Promo Management:** CRUD kode promo
- [ ] **Audit Log Viewer:** tabel dengan filter aksi dan rentang tanggal
- [ ] Edge Function `get-dashboard-stats`
- [ ] Notifikasi in-app (bell icon + dropdown) dari tabel `notifications`

**Deliverables:** Semua dashboard operasional.

---

### Phase 8 — Security Hardening & Testing

**Estimasi: 3–4 hari**

**Goals:** Aplikasi siap produksi dari sisi keamanan.

**Tasks:**

- [ ] Audit ulang semua RLS policies — test dengan user dari setiap role
- [ ] Tambahkan security headers di `vercel.json`
- [ ] Review CSP policy, pastikan tidak ada `unsafe-eval`
- [ ] Rate limiting di semua Edge Functions
- [ ] Pastikan semua secrets tidak ter-expose di response atau log
- [ ] Test OWASP Top 10 secara manual (XSS, SQL Injection, IDOR, CSRF)
- [ ] Load test sederhana (k6 atau Artillery) untuk memastikan performa
- [ ] Setup Sentry untuk error monitoring (opsional tapi direkomendasikan)
- [ ] Review seluruh `activity_logs` apakah sudah mencakup semua aksi kritis

**Deliverables:** Laporan keamanan, tidak ada critical issue.

---

### Phase 9 — Deployment & Go Live

**Estimasi: 2–3 hari**

**Goals:** Aplikasi online, stabil, dan terpantau.

**Tasks:**

- [ ] Setup Vercel project, hubungkan ke repo GitHub (auto-deploy dari `main`)
- [ ] Konfigurasi environment variables di Vercel (production)
- [ ] Setup custom domain + HTTPS (Vercel otomatis handle TLS)
- [ ] Switch Midtrans dari sandbox ke production
- [ ] Update `MIDTRANS_SERVER_KEY` dan URL webhook di Midtrans dashboard
- [ ] Jalankan smoke test di production: buat order, bayar, cek update status
- [ ] Setup health check monitoring (Betterstack / UptimeRobot — gratis)
- [ ] Dokumentasikan runbook: cara deploy, rollback, cek log

**Deliverables:** Aplikasi online, monitoring aktif.

---

## 15. Konvensi Koding

### Penamaan

```
Komponen React  : PascalCase            (MenuCard, CartDrawer)
Fungsi/Hooks    : camelCase             (useMenuItems, handleSubmit)
Konstanta       : SCREAMING_SNAKE_CASE  (MAX_UPLOAD_SIZE)
File Komponen   : PascalCase.tsx        (MenuCard.tsx)
File Utils/Hooks: camelCase.ts          (useAuth.ts, formatCurrency.ts)
File Types      : camelCase.types.ts    (order.types.ts)
```

### File Organization

```
src/
  components/     → Komponen UI reusable (tanpa logic bisnis)
  pages/          → Halaman (1 halaman = 1 folder)
  hooks/          → Custom hooks (useXxx)
  lib/            → Konfigurasi library (supabase, queryClient)
  services/       → Fungsi yang langsung panggil Supabase
  stores/         → Zustand stores (cart, UI state)
  types/          → TypeScript types & interfaces
  utils/          → Helper functions (format, validate)
  constants/      → Konstanta global
```

### TypeScript

- `strict: true` di `tsconfig.json`, tidak ada pengecualian
- Tidak boleh ada `any` kecuali benar-benar terpaksa (harus ada komentar alasannya)
- Semua API response harus punya tipe eksplisit (gunakan tipe Drizzle untuk konsistensi)
- Gunakan `interface` untuk data shapes, `type` untuk unions/intersections

### Async & Error Handling

```typescript
// Pattern yang digunakan di semua service function
export async function getMenuItems(filters?: MenuFilters) {
  const { data, error } = await supabase
    .from("menu_items")
    .select("...")
    .eq("is_active", true);

  if (error) throw error; // biarkan TanStack Query handle error
  return data;
}
```

---

## 16. Struktur Folder

```
roms/
├── public/
├── src/
│   ├── assets/
│   ├── components/
│   │   ├── ui/            → Komponen Shadcn/ui (Button, Input, Dialog, Badge, Table, Card, dll)
│   │   │                    Jangan edit manual — gunakan CLI: `npx shadcn@latest add [komponen]`
│   │   ├── layout/        → Navbar, Sidebar, Footer
│   │   ├── menu/          → MenuCard, MenuGrid, CategoryFilter
│   │   ├── cart/          → CartDrawer, CartItem
│   │   ├── order/         → OrderCard, OrderStatusBadge, OrderTimeline
│   │   └── dashboard/     → StatCard, RevenueChart, OrderTable
│   ├── pages/
│   │   ├── menu/          → index.tsx, MenuPage.tsx
│   │   ├── checkout/      → index.tsx, CheckoutPage.tsx
│   │   ├── orders/        → index.tsx, [id].tsx
│   │   ├── auth/          → login.tsx, register.tsx, forgot-password.tsx
│   │   ├── cashier/       → index.tsx, CashierDashboard.tsx
│   │   ├── manager/       → index.tsx, MenuManagement.tsx, Reports.tsx
│   │   └── admin/         → index.tsx, Users.tsx, AuditLogs.tsx
│   ├── hooks/
│   │   ├── useAuth.ts
│   │   ├── useCart.ts
│   │   ├── useMenuItems.ts
│   │   ├── useOrders.ts
│   │   └── useOrderRealtime.ts
│   ├── lib/
│   │   ├── supabase.ts     → Supabase client singleton
│   │   ├── queryClient.ts  → TanStack Query client config
│   │   └── queryKeys.ts    → Query key factory
│   ├── services/
│   │   ├── menu.service.ts
│   │   ├── order.service.ts
│   │   ├── cart.service.ts
│   │   └── payment.service.ts
│   ├── stores/
│   │   └── cartStore.ts    → Zustand cart store (guest)
│   ├── types/
│   │   ├── database.types.ts  → Auto-generated dari Supabase
│   │   ├── order.types.ts
│   │   └── menu.types.ts
│   ├── utils/
│   │   ├── formatCurrency.ts
│   │   ├── formatDate.ts
│   │   └── generateOrderNumber.ts
│   ├── constants/
│   │   ├── orderStatus.ts
│   │   └── paymentMethod.ts
│   ├── App.tsx
│   └── main.tsx
├── supabase/
│   ├── functions/
│   │   ├── create-order/      → index.ts
│   │   ├── create-payment/    → index.ts
│   │   ├── payment-webhook/   → index.ts
│   │   └── get-dashboard-stats/ → index.ts
│   └── migrations/
│       ├── 0001_initial_schema.sql
│       ├── 0002_rls_policies.sql
│       └── 0003_triggers.sql
├── drizzle/
│   └── schema.ts
├── .env.example
├── .env.local
├── vercel.json
├── drizzle.config.ts
├── vite.config.ts
├── tailwind.config.ts
└── tsconfig.json
```

---

## 17. Environment Variables

**File: `.env.example`**

```bash
# Supabase
VITE_SUPABASE_URL=https://xxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJ...

# Midtrans (Frontend — hanya Client Key, bukan Server Key!)
VITE_MIDTRANS_CLIENT_KEY=SB-Mid-client-xxxx
VITE_MIDTRANS_IS_PRODUCTION=false

# Cloudflare Turnstile (Frontend)
VITE_TURNSTILE_SITE_KEY=0x...

# Supabase Secrets (TIDAK boleh ada di frontend, disimpan di Supabase Dashboard)
# MIDTRANS_SERVER_KEY=SB-Mid-server-xxxx
# SUPABASE_SERVICE_ROLE_KEY=eyJ...
# RESEND_API_KEY=re_xxxx

# Database (untuk Drizzle migrations, HANYA di .env.local — tidak pernah di-commit)
DATABASE_URL=postgresql://postgres:[password]@db.xxxx.supabase.co:5432/postgres
```

> **Catatan untuk AI Agent:** `VITE_` prefix berarti variabel ter-expose ke browser. JANGAN pernah tambahkan `VITE_MIDTRANS_SERVER_KEY` atau `VITE_SUPABASE_SERVICE_ROLE_KEY` — ini adalah security vulnerability fatal.

---

## 18. Rekomendasi Tambahan

> Bagian ini berisi rekomendasi di luar scope original PRD yang dapat meningkatkan kualitas, keamanan, dan developer experience secara signifikan.

### 18.1 ⭐ Shadcn/ui untuk Komponen UI (Wajib)

Gunakan **Shadcn/ui** sebagai fondasi semua komponen UI. Shadcn bukan library yang di-install sebagai dependency — komponen-nya di-copy langsung ke `src/components/ui/` via CLI sehingga bisa dikustomisasi bebas.

```bash
# Inisialisasi Shadcn di project
npx shadcn@latest init

# Tambah komponen yang dibutuhkan satu per satu
npx shadcn@latest add button
npx shadcn@latest add input
npx shadcn@latest add dialog
npx shadcn@latest add badge
npx shadcn@latest add card
npx shadcn@latest add table
npx shadcn@latest add select
npx shadcn@latest add form
npx shadcn@latest add sheet        # untuk CartDrawer
npx shadcn@latest add dropdown-menu
npx shadcn@latest add avatar
npx shadcn@latest add separator
npx shadcn@latest add skeleton     # untuk loading state
npx shadcn@latest add tabs
```

> **Catatan untuk AI Agent:** JANGAN pernah edit file di `src/components/ui/` secara manual. Jika butuh variasi komponen, buat komponen baru di folder lain yang me-wrap komponen Shadcn. Gunakan `npx shadcn@latest add` untuk menambah komponen baru. Shadcn Form component sudah terintegrasi dengan React Hook Form + Zod — selalu gunakan pola ini untuk semua form di aplikasi.

### 18.2 ⭐ Zustand untuk Cart State (Wajib)

Gunakan **Zustand** sebagai cart store untuk guest user, alih-alih Context API murni. Zustand lebih ringan, lebih mudah di-persist ke localStorage, dan tidak menyebabkan unnecessary re-render.

```bash
npm install zustand
```

### 18.3 ⭐ React Hook Form + Zod (Wajib)

Seluruh form wajib menggunakan React Hook Form dengan resolver Zod. Ini mengurangi boilerplate, meningkatkan performa (uncontrolled components), dan memastikan validasi konsisten antara frontend dan backend.

```bash
npm install react-hook-form @hookform/resolvers zod
```

### 18.4 ⭐ Sonner untuk Toast Notifications (Wajib)

Gunakan **Sonner** sebagai pengganti alert/confirm browser. Lebih modern, mobile-friendly, dan bisa di-dismiss. Shadcn/ui sendiri merekomendasikan Sonner sebagai toast solution.

```bash
npm install sonner
```

### 18.5 Resend untuk Transactional Email

Gunakan **Resend** untuk kirim email konfirmasi order. Gratis hingga 3.000 email/bulan. Integrasikan di Edge Function `create-order`.

### 18.6 Progressive Web App (PWA)

Tambahkan PWA support menggunakan `vite-plugin-pwa`:

- Offline fallback page
- "Add to Home Screen" di mobile
- Cache asset statis

Ini sangat meningkatkan UX untuk pelanggan yang menggunakan HP dengan koneksi tidak stabil.

### 18.7 Supabase Type Generation

Setup otomatis generate TypeScript types dari schema Supabase:

```bash
# Tambahkan ke package.json scripts
"types:supabase": "supabase gen types typescript --project-id [id] > src/types/database.types.ts"
```

Jalankan setiap kali ada perubahan schema. Ini menghilangkan seluruh class bug `property X does not exist`.

### 18.8 Two-Stage Deployment (Dev → Production)

Sesuai best practice Drizzle + Supabase di production:

- Selalu jalankan dan verifikasi migrasi di **Supabase dev project** terlebih dahulu
- Baru apply ke **Supabase production project** secara manual via Supabase CLI pada saat siap deploy
- Vercel otomatis handle deploy frontend begitu kamu push ke branch `main` — tidak perlu setup tambahan
- Ini mencegah downtime akibat migrasi gagal di production

### 18.9 Polling sebagai Fallback Realtime

Jika Supabase Realtime disconnect, TanStack Query polling sebagai backup:

```typescript
useQuery({
  queryKey: queryKeys.orders.detail(orderId),
  queryFn: fetchOrder,
  // Aktifkan polling saat realtime disconnect
  refetchInterval: isRealtimeConnected ? false : 10_000,
});
```

### 18.10 Scheduled Job: Cek Status Pembayaran Pending

Buat Supabase Edge Function yang dipanggil via **pg_cron** setiap 5 menit untuk:

- Cari semua order dengan status `pending_payment` yang sudah lebih dari 30 menit
- Query status ke Midtrans API
- Update status jika sudah berubah di sisi Midtrans (mengatasi webhook yang tidak terkirim)

```sql
-- Setup pg_cron (aktifkan di Supabase Dashboard → Database → Extensions)
SELECT cron.schedule(
  'check-pending-payments',
  '*/5 * * * *',
  'SELECT net.http_post(url := ''https://[project].supabase.co/functions/v1/check-pending-payments'', ...)'
);
```

### 18.11 Komponen `<Currency>` Reusable

Buat komponen atau hook formatCurrency yang konsisten untuk rupiah:

```typescript
// utils/formatCurrency.ts
export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(amount);
}
// Result: "Rp 50.000"
```

---

## 19. Future Roadmap V2

### V1.1 — Quick Wins (1–2 bulan setelah launch)

- Export laporan ke CSV
- Konfigurasi pajak dinamis (PPN) dari dashboard admin
- Halaman "Pesanan Saya" yang lebih lengkap dengan pagination
- Push notification browser (Web Push API)

### V2.0 — Major Features (3–6 bulan)

**QR Table Ordering**

- Admin generate QR code unik per meja
- Customer scan → diarahkan ke menu dengan `table_id` pre-selected
- Order langsung dikirim ke dapur tanpa antri kasir

**Kitchen Display System (KDS)**

- Layar khusus dapur (TV/tablet)
- Tampil daftar order yang sedang diproses
- Sistem konfirmasi "order siap" dari dapur
- Integrasi dengan status pesanan customer

**WhatsApp Notification**

- Kirim notifikasi via WhatsApp Business API (Twilio / Fonnte / WA Gateway)
- Trigger: order dibuat, dibayar, sedang diproses, selesai, dibatalkan

**Loyalty Program**

- Point system: setiap Rp 10.000 = 1 point
- Tiers: Bronze, Silver, Gold
- Rewards: diskon, menu gratis

**Multi-Branch Support**

- Tabel `branches` tambahan
- Setiap menu, order, dan user dikaitkan ke branch tertentu
- Manager hanya bisa lihat data branch-nya sendiri

---

_Dokumen ini terakhir diperbarui: Juni 2026_
_Versi PRD: 2.0_
_Status: Ready for Development_
