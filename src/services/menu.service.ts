import { supabase } from "@/lib/supabase";
import type {
  Category,
  CategoryFilters,
  MenuItem,
  MenuFilters,
  MenuItemWithCategory,
} from "@/types/menu.types";
import { parsePrice } from "@/utils/formatCurrency";

// ==========================================
// Menu Service — Fungsi panggil Supabase
// ==========================================

/**
 * Ambil daftar kategori aktif, diurutkan berdasarkan sort_order.
 */
export async function getCategories(
  filters?: CategoryFilters
): Promise<Category[]> {
  let query = supabase
    .from("categories")
    .select("*")
    .order("sort_order", { ascending: true });

  if (filters?.isActive !== undefined) {
    query = query.eq("is_active", filters.isActive);
  } else {
    // Default: hanya yang aktif
    query = query.eq("is_active", true);
  }

  if (filters?.search) {
    query = query.ilike("name", `%${filters.search}%`);
  }

  const { data, error } = await query;
  if (error) throw error;

  return (data ?? []).map(mapCategory);
}

/**
 * Ambil satu kategori berdasarkan ID.
 */
export async function getCategoryById(id: string): Promise<Category> {
  const { data, error } = await supabase
    .from("categories")
    .select("*")
    .eq("id", id)
    .single();

  if (error) throw error;
  return mapCategory(data);
}

/**
 * Ambil daftar menu items dengan filter dan pagination.
 */
export async function getMenuItems(
  filters?: MenuFilters
): Promise<MenuItem[]> {
  const limit = filters?.limit ?? 50;
  const page = filters?.page ?? 1;
  const offset = (page - 1) * limit;

  let query = supabase
    .from("menu_items")
    .select("*", { count: "exact" })
    .range(offset, offset + limit - 1);

  // Filters
  if (filters?.isActive !== undefined) {
    query = query.eq("is_active", filters.isActive);
  } else {
    query = query.eq("is_active", true);
  }

  if (filters?.categoryId) {
    query = query.eq("category_id", filters.categoryId);
  }

  if (filters?.isFeatured !== undefined) {
    query = query.eq("is_featured", filters.isFeatured);
  }

  if (filters?.search) {
    query = query.ilike("name", `%${filters.search}%`);
  }

  // Sorting
  const sortBy = filters?.sortBy ?? "sort_order";
  const sortOrder = filters?.sortOrder ?? "asc";
  const columnMap: Record<string, string> = {
    name: "name",
    price: "price",
    sort_order: "sort_order",
    created_at: "created_at",
  };
  query = query.order(columnMap[sortBy] ?? "sort_order", {
    ascending: sortOrder === "asc",
  });

  const { data, error } = await query;
  if (error) throw error;

  return (data ?? []).map(mapMenuItem);
}

/**
 * Ambil daftar menu items beserta data kategorinya.
 */
export async function getMenuItemsWithCategory(
  filters?: MenuFilters
): Promise<MenuItemWithCategory[]> {
  const limit = filters?.limit ?? 50;
  const page = filters?.page ?? 1;
  const offset = (page - 1) * limit;

  let query = supabase
    .from("menu_items")
    .select("*, categories(id, name, slug)")
    .range(offset, offset + limit - 1);

  if (filters?.isActive !== undefined) {
    query = query.eq("is_active", filters.isActive);
  } else {
    query = query.eq("is_active", true);
  }

  if (filters?.categoryId) {
    query = query.eq("category_id", filters.categoryId);
  }

  if (filters?.isFeatured !== undefined) {
    query = query.eq("is_featured", filters.isFeatured);
  }

  if (filters?.search) {
    query = query.ilike("name", `%${filters.search}%`);
  }

  const sortBy = filters?.sortBy ?? "sort_order";
  const sortOrder = filters?.sortOrder ?? "asc";
  const columnMap: Record<string, string> = {
    name: "name",
    price: "price",
    sort_order: "sort_order",
    created_at: "created_at",
  };
  query = query.order(columnMap[sortBy] ?? "sort_order", {
    ascending: sortOrder === "asc",
  });

  const { data, error } = await query;
  if (error) throw error;

  return (data ?? []).map((item) => ({
    ...mapMenuItem(item),
    category: item.categories
      ? {
          id: item.categories.id,
          name: item.categories.name,
          slug: item.categories.slug,
        }
      : null,
  }));
}

/**
 * Ambil satu menu item berdasarkan ID.
 */
export async function getMenuItemById(id: string): Promise<MenuItem> {
  const { data, error } = await supabase
    .from("menu_items")
    .select("*")
    .eq("id", id)
    .single();

  if (error) throw error;
  return mapMenuItem(data);
}

/**
 * Ambil satu menu item berdasarkan slug.
 */
export async function getMenuItemBySlug(slug: string): Promise<MenuItem> {
  const { data, error } = await supabase
    .from("menu_items")
    .select("*")
    .eq("slug", slug)
    .eq("is_active", true)
    .single();

  if (error) throw error;
  return mapMenuItem(data);
}

// ==========================================
// Mapper Helper (snake_case → camelCase)
// ==========================================

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapCategory(raw: any): Category {
  return {
    id: raw.id,
    name: raw.name,
    slug: raw.slug,
    description: raw.description,
    imageUrl: raw.image_url,
    sortOrder: raw.sort_order,
    isActive: raw.is_active,
    createdAt: raw.created_at,
    updatedAt: raw.updated_at,
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapMenuItem(raw: any): MenuItem {
  return {
    id: raw.id,
    categoryId: raw.category_id,
    name: raw.name,
    slug: raw.slug,
    description: raw.description,
    price: parsePrice(raw.price),
    imageUrl: raw.image_url,
    stock: raw.stock,
    isActive: raw.is_active,
    isFeatured: raw.is_featured,
    sortOrder: raw.sort_order,
    createdAt: raw.created_at,
    updatedAt: raw.updated_at,
  };
}
