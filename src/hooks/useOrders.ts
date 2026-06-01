import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/lib/queryKeys";
import {
  getOrders,
  getMyOrders,
  getOrderById,
  updateOrderStatus,
} from "@/services/order.service";
import type { OrderFilters, OrderStatus } from "@/types/order.types";
import { toast } from "sonner";

// ==========================================
// Order TanStack Query Hooks
// ==========================================

/**
 * Hook untuk mengambil daftar pesanan (staff view).
 */
export function useOrders(filters?: OrderFilters) {
  return useQuery({
    queryKey: queryKeys.orders.list(filters),
    queryFn: () => getOrders(filters),
  });
}

/**
 * Hook untuk mengambil pesanan milik customer yang sedang login.
 */
export function useMyOrders(userId: string | undefined) {
  return useQuery({
    queryKey: queryKeys.orders.myOrders(userId!),
    queryFn: () => getMyOrders(userId!),
    enabled: !!userId,
  });
}

/**
 * Hook untuk mengambil detail satu pesanan.
 */
export function useOrderById(id: string | undefined) {
  return useQuery({
    queryKey: queryKeys.orders.detail(id!),
    queryFn: () => getOrderById(id!),
    enabled: !!id,
  });
}

/**
 * Hook mutation untuk mengubah status pesanan.
 */
export function useUpdateOrderStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      orderId,
      status,
      cancelReason,
      cancelledBy,
    }: {
      orderId: string;
      status: OrderStatus;
      cancelReason?: string;
      cancelledBy?: string;
    }) => updateOrderStatus(orderId, status, cancelReason, cancelledBy),

    onSuccess: (_data, variables) => {
      // Invalidate semua query order terkait
      queryClient.invalidateQueries({ queryKey: queryKeys.orders.all });
      queryClient.invalidateQueries({
        queryKey: queryKeys.orders.detail(variables.orderId),
      });

      toast.success("Status pesanan berhasil diperbarui");
    },

    onError: (error) => {
      toast.error(`Gagal memperbarui status: ${error.message}`);
    },
  });
}
