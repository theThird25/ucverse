
export type StoreProductSort =
  | "newest"
  | "price-asc"
  | "price-desc"
  | "name-asc"
  | "name-desc";

export type StoreAvailability =
  | "all"
  | "in-stock"
  | "out-of-stock";

export interface StoreProductFilters {
  search?: string;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  availability?: StoreAvailability;
  sort?: StoreProductSort;
  featured?: boolean;
}

export interface StoreProduct {
  id: string;
  name: string;
  description: string;
  category: string;

  price: number;
  priceCentavos: number;

  image: string;
  images: string[];

  sizes: string[];

  stock: number;
  stockBySize: Record<string, number>;

  isActive: boolean;
  isFeatured: boolean;

  createdAt: string;
  updatedAt: string;
}

export interface StoreCategory {
  id: string;
  name: string;
  description: string;
  isActive: boolean;
}
