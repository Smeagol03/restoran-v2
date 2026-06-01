// ==========================================
// Menu & Category Types
// ==========================================

/** Tipe data kategori sesuai skema database */
export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  imageUrl: string | null;
  sortOrder: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

/** Tipe data menu item sesuai skema database */
export interface MenuItem {
  id: string;
  categoryId: string | null;
  name: string;
  slug: string;
  description: string | null;
  price: number; // Akan di-parse dari string numeric DB
  imageUrl: string | null;
  stock: number; // -1 = unlimited, 0 = habis, > 0 = terbatas
  isActive: boolean;
  isFeatured: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

/** Menu item dengan data kategori di-join */
export interface MenuItemWithCategory extends MenuItem {
  category: Pick<Category, "id" | "name" | "slug"> | null;
}

/** Filter untuk daftar menu */
export interface MenuFilters {
  categoryId?: string;
  search?: string;
  isActive?: boolean;
  isFeatured?: boolean;
  sortBy?: "name" | "price" | "sort_order" | "created_at";
  sortOrder?: "asc" | "desc";
  page?: number;
  limit?: number;
}

/** Filter untuk daftar kategori */
export interface CategoryFilters {
  isActive?: boolean;
  search?: string;
}
