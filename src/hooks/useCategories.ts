import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/lib/queryKeys";
import { getCategories, getCategoryById } from "@/services/menu.service";
import type { CategoryFilters } from "@/types/menu.types";

// ==========================================
// Category TanStack Query Hooks
// ==========================================

/**
 * Hook untuk mengambil daftar kategori.
 */
export function useCategories(filters?: CategoryFilters) {
  return useQuery({
    queryKey: queryKeys.categories.list(),
    queryFn: () => getCategories(filters),
  });
}

/**
 * Hook untuk mengambil detail satu kategori.
 */
export function useCategoryById(id: string | undefined) {
  return useQuery({
    queryKey: queryKeys.categories.detail(id!),
    queryFn: () => getCategoryById(id!),
    enabled: !!id,
  });
}
