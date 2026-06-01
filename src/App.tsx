import { BrowserRouter, Routes, Route, Navigate, Link } from "react-router-dom";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "./lib/queryClient";
import { AuthProvider } from "./context/AuthContext";
import { ProtectedRoute } from "./components/layout/ProtectedRoute";
import { Login } from "./pages/auth/Login";
import { Register } from "./pages/auth/Register";
import { ForgotPassword } from "./pages/auth/ForgotPassword";
import { ResetPassword } from "./pages/auth/ResetPassword";
import { useAuth } from "./hooks/useAuth";

// ==========================================
// 1. DUMMY PAGES SKELETON
// ==========================================

const MenuPage = () => {
  const { profile, signOut } = useAuth();
  return (
    <div className="flex h-screen flex-col items-center justify-center bg-zinc-950 text-white gap-4">
      <h1 className="text-3xl font-extrabold text-amber-500">Menu Page (Skeletal)</h1>
      <p className="text-zinc-400">Selamat datang, {profile?.fullName || profile?.email}!</p>
      <p className="text-xs text-zinc-500 bg-zinc-900 border border-zinc-800 px-3 py-1.5 rounded-lg">
        Peran Anda: <span className="text-amber-400 font-bold uppercase">{profile?.role}</span>
      </p>
      <button
        onClick={signOut}
        className="rounded-lg bg-red-600 hover:bg-red-700 text-xs px-4 py-2 font-bold transition-colors cursor-pointer"
      >
        Keluar Akun
      </button>
    </div>
  );
};

const CashierPage = () => {
  const { profile, signOut } = useAuth();
  return (
    <div className="flex h-screen flex-col items-center justify-center bg-zinc-950 text-white gap-4">
      <h1 className="text-3xl font-extrabold text-blue-500">Cashier Dashboard (Skeletal)</h1>
      <p className="text-zinc-400">Halo Cashier, {profile?.fullName || profile?.email}</p>
      <button
        onClick={signOut}
        className="rounded-lg bg-red-600 hover:bg-red-700 text-xs px-4 py-2 font-bold transition-colors cursor-pointer"
      >
        Keluar Akun
      </button>
    </div>
  );
};

const ManagerPage = () => {
  const { profile, signOut } = useAuth();
  return (
    <div className="flex h-screen flex-col items-center justify-center bg-zinc-950 text-white gap-4">
      <h1 className="text-3xl font-extrabold text-emerald-500">Manager & Admin Dashboard (Skeletal)</h1>
      <p className="text-zinc-400">Halo Manager/Admin, {profile?.fullName || profile?.email}</p>
      <button
        onClick={signOut}
        className="rounded-lg bg-red-600 hover:bg-red-700 text-xs px-4 py-2 font-bold transition-colors cursor-pointer"
      >
        Keluar Akun
      </button>
    </div>
  );
};

// ==========================================
// 2. MAIN APPLICATION ROUTING
// ==========================================

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            {/* Rute Awal (Redirect ke Halaman Menu) */}
            <Route path="/" element={<Navigate to="/menu" replace />} />

            {/* -------------------------------------------------- */}
            {/* RUTE GUEST ONLY (Login, Register, dll.) */}
            {/* -------------------------------------------------- */}
            <Route
              path="/auth/login"
              element={
                <ProtectedRoute requireAuth={false}>
                  <Login />
                </ProtectedRoute>
              }
            />
            <Route
              path="/auth/register"
              element={
                <ProtectedRoute requireAuth={false}>
                  <Register />
                </ProtectedRoute>
              }
            />
            <Route
              path="/auth/forgot-password"
              element={
                <ProtectedRoute requireAuth={false}>
                  <ForgotPassword />
                </ProtectedRoute>
              }
            />
            <Route
              path="/auth/reset-password"
              element={
                <ProtectedRoute requireAuth={false}>
                  <ResetPassword />
                </ProtectedRoute>
              }
            />

            {/* -------------------------------------------------- */}
            {/* RUTE TERPROTEKSI (PROTECTED ROUTES) */}
            {/* -------------------------------------------------- */}
            
            {/* Halaman Menu (Diakses oleh semua pengguna terdaftar) */}
            <Route
              path="/menu"
              element={
                <ProtectedRoute requireAuth={true} allowedRoles={["customer"]}>
                  <MenuPage />
                </ProtectedRoute>
              }
            />

            {/* Halaman Kasir (Hanya Cashier ke atas: Cashier, Manager, Admin) */}
            <Route
              path="/cashier"
              element={
                <ProtectedRoute requireAuth={true} allowedRoles={["cashier"]}>
                  <CashierPage />
                </ProtectedRoute>
              }
            />

            {/* Halaman Manager & Admin (Hanya Manager ke atas: Manager, Admin) */}
            <Route
              path="/manager"
              element={
                <ProtectedRoute requireAuth={true} allowedRoles={["manager"]}>
                  <ManagerPage />
                </ProtectedRoute>
              }
            />

            {/* Rute 404 (Fallback) */}
            <Route
              path="*"
              element={
                <div className="flex h-screen flex-col items-center justify-center bg-zinc-950 text-white">
                  <h1 className="text-4xl font-black text-amber-500">404</h1>
                  <p className="text-sm text-zinc-500 mt-2">Halaman tidak ditemukan</p>
                  <Link to="/" className="mt-4 text-xs bg-zinc-900 px-3 py-2 rounded border border-zinc-800 text-amber-400 hover:bg-zinc-800 transition-colors">
                    Kembali ke Beranda
                  </Link>
                </div>
              }
            />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </QueryClientProvider>
  );
}
