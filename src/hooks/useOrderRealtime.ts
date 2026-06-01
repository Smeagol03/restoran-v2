import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import { queryKeys } from "@/lib/queryKeys";

// ==========================================
// Realtime Order Subscription Hook
// ==========================================
// Mengikuti pola PRD Section 9: Realtime + TanStack Query

/**
 * Hook untuk mendengarkan perubahan status pesanan secara real-time
 * via Supabase Realtime. Hanya men-trigger invalidateQueries —
 * biarkan TanStack Query yang re-fetch data terbaru.
 *
 * @param orderId - ID pesanan yang akan dipantau
 */
export function useOrderRealtime(orderId: string | undefined) {
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!orderId) return;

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
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [orderId, queryClient]);
}

/**
 * Hook untuk mendengarkan pesanan baru masuk (untuk Cashier dashboard).
 * Trigger re-fetch daftar pesanan setiap ada INSERT atau UPDATE.
 */
export function useOrdersRealtime() {
  const queryClient = useQueryClient();

  useEffect(() => {
    const channel = supabase
      .channel("orders:all")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "orders",
        },
        () => {
          // Invalidate semua query orders
          queryClient.invalidateQueries({
            queryKey: queryKeys.orders.all,
          });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [queryClient]);
}
