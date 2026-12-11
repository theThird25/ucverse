
export interface ProductCategory {
  id: string;
  name: string;
  description: string;
  isActive: boolean;
}

export interface CategoryRequest {
  name: string;
  description?: string;
}

export interface ApiProduct {
  id: string;
  name: string;
  description: string;
  category: string;

  priceCentavos: number;
  price: number;

  image: string;
  images: string[];
  sizes: string[];

  stockBySize: Record<string, number>;
  stock: number;

  isActive: boolean;
  isFeatured: boolean;

  createdAt: string;
  updatedAt: string;
}

export interface ProductRequest {
  name: string;
  description: string;
  category: string;

  priceCentavos: number;

  image: string;
  images: string[];
  sizes: string[];

  isActive: boolean;
  isFeatured: boolean;
}

export interface ProductFilters {
  search?: string;
  category?: string;

  minPrice?: number;
  maxPrice?: number;

  inStock?: boolean;
  featured?: boolean;

  sort?:
    | "featured"
    | "new"
    | "price-low"
    | "price-high"
    | "name";
}
