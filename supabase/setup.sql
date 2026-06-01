-- ROMS v2.0 Setup Script (RLS & Triggers)
-- Jalankan skrip ini melalui SQL Editor di Dashboard Supabase Cloud Anda.

-- =========================================================================
-- 1. REFERENSI KE SEGMENT AUTH SUPABASE (FOREIGN KEY INTEGRITY)
-- =========================================================================

-- Hubungkan tabel profiles ke auth.users milik Supabase
ALTER TABLE IF EXISTS public.profiles
  ADD CONSTRAINT fk_profiles_auth_users
  FOREIGN KEY (id) REFERENCES auth.users(id) ON DELETE CASCADE;

-- =========================================================================
-- 2. TRIGGERS: AUTO-UPDATE updated_at
-- =========================================================================

CREATE OR REPLACE FUNCTION trigger_set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Pasang pemicu ke tabel-tabel yang memiliki kolom updated_at
CREATE OR REPLACE TRIGGER set_updated_at BEFORE UPDATE ON profiles FOR EACH ROW EXECUTE FUNCTION trigger_set_updated_at();
CREATE OR REPLACE TRIGGER set_updated_at BEFORE UPDATE ON categories FOR EACH ROW EXECUTE FUNCTION trigger_set_updated_at();
CREATE OR REPLACE TRIGGER set_updated_at BEFORE UPDATE ON menu_items FOR EACH ROW EXECUTE FUNCTION trigger_set_updated_at();
CREATE OR REPLACE TRIGGER set_updated_at BEFORE UPDATE ON carts FOR EACH ROW EXECUTE FUNCTION trigger_set_updated_at();
CREATE OR REPLACE TRIGGER set_updated_at BEFORE UPDATE ON orders FOR EACH ROW EXECUTE FUNCTION trigger_set_updated_at();
CREATE OR REPLACE TRIGGER set_updated_at BEFORE UPDATE ON payments FOR EACH ROW EXECUTE FUNCTION trigger_set_updated_at();
CREATE OR REPLACE TRIGGER set_updated_at BEFORE UPDATE ON discount_codes FOR EACH ROW EXECUTE FUNCTION trigger_set_updated_at();

-- =========================================================================
-- 3. TRIGGERS: AUTO-PROFILE PADA SAAT USER MENDAFTAR (AUTH SIGNUP)
-- =========================================================================

CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, role)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'fullName', ''),
    'customer'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Hapus trigger jika sudah ada sebelumnya agar tidak duplikat
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

-- Pasang trigger setelah pendaftaran berhasil di auth.users Supabase
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- =========================================================================
-- 4. KEAMANAN: ROW LEVEL SECURITY (RLS) POLICIES
-- =========================================================================

-- Aktifkan RLS pada seluruh tabel sensitif
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE menu_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE carts ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE discount_codes ENABLE ROW LEVEL SECURITY;
ALTER TABLE activity_logs ENABLE ROW LEVEL SECURITY;

-- --------------------------------------------------
-- POLICIES: PROFILES
-- --------------------------------------------------
DROP POLICY IF EXISTS "profiles: owner access" ON profiles;
CREATE POLICY "profiles: owner access" ON profiles
  FOR ALL USING (auth.uid() = id);

DROP POLICY IF EXISTS "profiles: staff read all" ON profiles;
CREATE POLICY "profiles: staff read all" ON profiles
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM profiles p
      WHERE p.id = auth.uid() AND p.role IN ('cashier', 'manager', 'admin')
    )
  );

-- --------------------------------------------------
-- POLICIES: CATEGORIES
-- --------------------------------------------------
DROP POLICY IF EXISTS "categories: public read active" ON categories;
CREATE POLICY "categories: public read active" ON categories
  FOR SELECT USING (is_active = TRUE);

DROP POLICY IF EXISTS "categories: staff full access" ON categories;
CREATE POLICY "categories: staff full access" ON categories
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM profiles p
      WHERE p.id = auth.uid() AND p.role IN ('manager', 'admin')
    )
  );

-- --------------------------------------------------
-- POLICIES: MENU ITEMS
-- --------------------------------------------------
DROP POLICY IF EXISTS "menu_items: public read active" ON menu_items;
CREATE POLICY "menu_items: public read active" ON menu_items
  FOR SELECT USING (is_active = TRUE);

DROP POLICY IF EXISTS "menu_items: staff full access" ON menu_items;
CREATE POLICY "menu_items: staff full access" ON menu_items
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM profiles p
      WHERE p.id = auth.uid() AND p.role IN ('manager', 'admin')
    )
  );

-- --------------------------------------------------
-- POLICIES: CARTS
-- --------------------------------------------------
DROP POLICY IF EXISTS "carts: owner access" ON carts;
CREATE POLICY "carts: owner access" ON carts
  FOR ALL USING (userId = auth.uid() OR session_id IS NOT NULL);

-- --------------------------------------------------
-- POLICIES: ORDERS
-- --------------------------------------------------
DROP POLICY IF EXISTS "orders: customer own orders" ON orders;
CREATE POLICY "orders: customer own orders" ON orders
  FOR SELECT USING (user_id = auth.uid());

DROP POLICY IF EXISTS "orders: staff read all" ON orders;
CREATE POLICY "orders: staff read all" ON orders
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM profiles p
      WHERE p.id = auth.uid() AND p.role IN ('cashier', 'manager', 'admin')
    )
  );

DROP POLICY IF EXISTS "orders: staff update status" ON orders;
CREATE POLICY "orders: staff update status" ON orders
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM profiles p
      WHERE p.id = auth.uid() AND p.role IN ('cashier', 'manager', 'admin')
    )
  );

-- --------------------------------------------------
-- POLICIES: ORDER ITEMS
-- --------------------------------------------------
DROP POLICY IF EXISTS "order_items: customer own items" ON order_items;
CREATE POLICY "order_items: customer own items" ON order_items
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM orders o
      WHERE o.id = order_id AND o.user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "order_items: staff read all" ON order_items;
CREATE POLICY "order_items: staff read all" ON order_items
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM profiles p
      WHERE p.id = auth.uid() AND p.role IN ('cashier', 'manager', 'admin')
    )
  );

-- --------------------------------------------------
-- POLICIES: PAYMENTS
-- --------------------------------------------------
DROP POLICY IF EXISTS "payments: customer own payment" ON payments;
CREATE POLICY "payments: customer own payment" ON payments
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM orders o
      WHERE o.id = order_id AND o.user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "payments: staff read all" ON payments;
CREATE POLICY "payments: staff read all" ON payments
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM profiles p
      WHERE p.id = auth.uid() AND p.role IN ('cashier', 'manager', 'admin')
    )
  );

-- --------------------------------------------------
-- POLICIES: NOTIFICATIONS
-- --------------------------------------------------
DROP POLICY IF EXISTS "notifications: owner read" ON notifications;
CREATE POLICY "notifications: owner read" ON notifications
  FOR SELECT USING (user_id = auth.uid());

DROP POLICY IF EXISTS "notifications: staff read order notifications" ON notifications;
CREATE POLICY "notifications: staff read order notifications" ON notifications
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM profiles p
      WHERE p.id = auth.uid() AND p.role IN ('cashier', 'manager', 'admin')
    )
  );

-- --------------------------------------------------
-- POLICIES: DISCOUNT CODES
-- --------------------------------------------------
DROP POLICY IF EXISTS "discount_codes: active codes read" ON discount_codes;
CREATE POLICY "discount_codes: active codes read" ON discount_codes
  FOR SELECT USING (is_active = TRUE);

DROP POLICY IF EXISTS "discount_codes: manager admin access" ON discount_codes;
CREATE POLICY "discount_codes: manager admin access" ON discount_codes
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM profiles p
      WHERE p.id = auth.uid() AND p.role IN ('manager', 'admin')
    )
  );

-- --------------------------------------------------
-- POLICIES: ACTIVITY LOGS
-- --------------------------------------------------
DROP POLICY IF EXISTS "activity_logs: manager admin read" ON activity_logs;
CREATE POLICY "activity_logs: manager admin read" ON activity_logs
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM profiles p
      WHERE p.id = auth.uid() AND p.role IN ('manager', 'admin')
    )
  );

DROP POLICY IF EXISTS "activity_logs: insert access" ON activity_logs;
CREATE POLICY "activity_logs: insert access" ON activity_logs
  FOR INSERT WITH CHECK (TRUE); -- Izinkan sistem/user mencatat log aktivitas
