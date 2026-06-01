import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";

// Hirarki Role berdasarkan Section 5 PRD
const ROLE_WEIGHTS: Record<string, number> = {
  customer: 1,
  cashier: 2,
  manager: 3,
  admin: 4,
};

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: ("customer" | "cashier" | "manager" | "admin")[];
  requireAuth?: boolean;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  allowedRoles,
  requireAuth = true,
}) => {
  const { profile, isLoading } = useAuth();
  const location = useLocation();

  // Loading state
  if (isLoading) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-background text-foreground">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          <p className="text-sm font-medium text-muted-foreground animate-pulse">
            Memuat profil pengguna...
          </p>
        </div>
      </div>
    );
  }

  // Jika halaman butuh login, tapi user belum login
  if (requireAuth && !profile) {
    return <Navigate to="/auth/login" state={{ from: location }} replace />;
  }

  // Jika halaman HANYA untuk guest (seperti halaman Login/Register), tapi user sudah login
  if (!requireAuth && profile) {
    // Alihkan ke dashboard yang sesuai berdasarkan role
    if (profile.role === "admin" || profile.role === "manager") {
      return <Navigate to="/manager" replace />;
    }
    if (profile.role === "cashier") {
      return <Navigate to="/cashier" replace />;
    }
    return <Navigate to="/menu" replace />;
  }

  // Cek otorisasi berdasarkan role (mendukung role hierarchy)
  if (requireAuth && allowedRoles && profile) {
    const userWeight = ROLE_WEIGHTS[profile.role] || 1;
    
    // Cek apakah user memiliki bobot peran yang cukup untuk setidaknya salah satu role yang diizinkan
    const isAuthorized = allowedRoles.some((role) => {
      const allowedWeight = ROLE_WEIGHTS[role] || 1;
      return userWeight >= allowedWeight;
    });

    if (!isAuthorized) {
      // Jika tidak diotorisasi, alihkan ke halaman default yang aman sesuai role mereka
      if (profile.role === "admin" || profile.role === "manager") {
        return <Navigate to="/manager" replace />;
      }
      if (profile.role === "cashier") {
        return <Navigate to="/cashier" replace />;
      }
      return <Navigate to="/menu" replace />;
    }
  }

  // Akun dinonaktifkan
  if (profile && !profile.isActive) {
    return (
      <div className="flex h-screen w-screen flex-col items-center justify-center bg-background text-center px-4">
        <h1 className="text-2xl font-bold text-destructive">Akun Dinonaktifkan</h1>
        <p className="mt-2 text-muted-foreground max-w-md">
          Akun Anda telah dinonaktifkan oleh administrator. Silakan hubungi manajemen restoran untuk bantuan lebih lanjut.
        </p>
      </div>
    );
  }

  return <>{children}</>;
};
