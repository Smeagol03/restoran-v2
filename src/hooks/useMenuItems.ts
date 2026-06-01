import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/lib/queryKeys";
import {
  getMenuItems,
  getMenuItemsWithCategory,
  getMenuItemById,
  getMenuItemBySlug,
} from "@/services/menu.service";
import type { MenuFilters } from "@/types/menu.types";

// ==========================================
// Menu TanStack Query Hooks
// ==========================================

/**
 * Hook untuk mengambil daftar menu items.
 */
export function useMenuItems(filters?: MenuFilters) {
  return useQuery({
    queryKey: queryKeys.menus.list(filters),
    queryFn: () => getMenuItems(filters),
  });
}

/**
 * Hook untuk mengambil daftar menu items beserta data kategori.
 */
export function useMenuItemsWithCategory(filters?: MenuFilters) {
  return useQuery({
    queryKey: queryKeys.menus.list(filters),
    queryFn: () => getMenuItemsWithCategory(filters),
  });
}

/**
 * Hook untuk mengambil detail satu menu item berdasarkan ID.
 */
export function useMenuItemById(id: string | undefined) {
  return useQuery({
    queryKey: queryKeys.menus.detail(id!),
    queryFn: () => getMenuItemById(id!),
    enabled: !!id,
  });
}

/**
 * Hook untuk mengambil detail satu menu item berdasarkan slug.
 */
export function useMenuItemBySlug(slug: string | undefined) {
  return useQuery({
    queryKey: ["menus", "slug", slug],
    queryFn: () => getMenuItemBySlug(slug!),
    enabled: !!slug,
  });
}
