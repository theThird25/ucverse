
export type Category =
  | "apparel"
  | "accessories"
  | "essentials";

export interface Product {
  id: string;
  name: string;
  category: Category;
  price: number;
  image: string;
  description: string;
  stock: number;
  isActive: boolean;
  isFeatured: boolean;
  createdAt: string;
  images?: string[];
  sizes?: string[];
}

export interface StockMovement {
  id: string;
  productId: string;
  productName: string;
  previousStock: number;
  newStock: number;
  change: number;
  reason: string;
  createdAt: string;
}

export const categories: {
  id: Category;
  name: string;
}[] = [
  { id: "apparel", name: "Apparel" },
  { id: "accessories", name: "Accessories" },
  { id: "essentials", name: "Essentials" },
];

const initialProducts: Product[] = [
  {
    id: "tee",
    name: "UC Essential Tee",
    category: "apparel",
    price: 499,
    image: "/images/products/tee.svg",
    description:
      "An everyday campus essential with a comfortable fit.",
    stock: 25,
    isActive: true,
    isFeatured: true,
    createdAt: "2026-12-01",
  },
  {
    id: "hoodie",
    name: "Campus Hoodie",
    category: "apparel",
    price: 899,
    image: "/images/products/hoodie.svg",
    description:
      "A comfortable hoodie designed for everyday campus wear.",
    stock: 15,
    isActive: true,
    isFeatured: true,
    createdAt: "2026-12-02",
  },
  {
    id: "tote",
    name: "UC Canvas Tote",
    category: "accessories",
    price: 299,
    image: "/images/products/tote.svg",
    description:
      "A practical canvas tote for books and daily essentials.",
    stock: 30,
    isActive: true,
    isFeatured: true,
    createdAt: "2026-12-03",
  },
  {
    id: "tumbler",
    name: "UC Tumbler",
    category: "essentials",
    price: 399,
    image: "/images/products/tumbler.svg",
    description:
      "A reusable tumbler for your daily refreshments.",
    stock: 0,
    isActive: true,
    isFeatured: true,
    createdAt: "2026-12-04",
  },
  {
    id: "classic-tee",
    name: "UC Classic Tee",
    category: "apparel",
    price: 549,
    image: "/images/products/tee.svg",
    description:
      "A classic university-inspired everyday shirt.",
    stock: 18,
    isActive: true,
    isFeatured: false,
    createdAt: "2026-12-05",
  },
  {
    id: "everyday-hoodie",
    name: "Everyday Hoodie",
    category: "apparel",
    price: 999,
    image: "/images/products/hoodie.svg",
    description:
      "A relaxed hoodie for comfortable everyday styling.",
    stock: 8,
    isActive: true,
    isFeatured: false,
    createdAt: "2026-12-06",
  },
  {
    id: "campus-tote",
    name: "Campus Tote",
    category: "accessories",
    price: 349,
    image: "/images/products/tote.svg",
    description:
      "A versatile bag for your university essentials.",
    stock: 12,
    isActive: true,
    isFeatured: false,
    createdAt: "2026-12-07",
  },
  {
    id: "everyday-tumbler",
    name: "Everyday Tumbler",
    category: "essentials",
    price: 449,
    image: "/images/products/tumbler.svg",
    description:
      "A convenient reusable tumbler for everyday use.",
    stock: 20,
    isActive: true,
    isFeatured: false,
    createdAt: "2026-12-08",
  },
];

const PRODUCTS_KEY = "ucverse-products";
const MOVEMENTS_KEY = "ucverse-stock-movements";

function readStorage<T>(
  key: string,
  fallback: T
): T {
  try {
    const stored = localStorage.getItem(key);

    return stored
      ? (JSON.parse(stored) as T)
      : fallback;
  } catch {
    return fallback;
  }
}

const savedProducts = readStorage<Product[]>(
  PRODUCTS_KEY,
  initialProducts
);

export let products: Product[] =
  Array.isArray(savedProducts)
    ? savedProducts
    : initialProducts;

let stockMovements = readStorage<StockMovement[]>(
  MOVEMENTS_KEY,
  []
);

if (!Array.isArray(stockMovements)) {
  stockMovements = [];
}

const listeners = new Set<() => void>();

export function subscribeProducts(
  listener: () => void
) {
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
  };
}

export function getProductsSnapshot() {
  return products;
}

export function getStockMovements() {
  return stockMovements;
}

function persistProducts(
  nextProducts: Product[],
  nextMovements = stockMovements
) {
  // Save before publishing the new state.
  localStorage.setItem(
    PRODUCTS_KEY,
    JSON.stringify(nextProducts)
  );

  localStorage.setItem(
    MOVEMENTS_KEY,
    JSON.stringify(nextMovements)
  );

  products = nextProducts;
  stockMovements = nextMovements;

  listeners.forEach((listener) => listener());
}

export function createProduct(
  data: Omit<Product, "id" | "createdAt">
) {
  if (
    !data.name.trim() ||
    !Number.isFinite(data.price) ||
    data.price <= 0 ||
    !Number.isSafeInteger(data.stock) ||
    data.stock < 0
  ) {
    throw new Error("Invalid product information.");
  }

  const product: Product = {
    ...data,
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
  };

  persistProducts([product, ...products]);

  return product;
}

export function updateProduct(
  id: string,
  data: Partial<
    Omit<Product, "id" | "createdAt" | "stock">
  >
) {
  const existing = products.find(
    (product) => product.id === id
  );

  if (!existing) {
    throw new Error("Product not found.");
  }

  const updated = {
    ...existing,
    ...data,
  };

  if (
    !updated.name.trim() ||
    !Number.isFinite(updated.price) ||
    updated.price <= 0
  ) {
    throw new Error("Invalid product information.");
  }

  persistProducts(
    products.map((product) =>
      product.id === id
        ? updated
        : product
    )
  );
}

export function toggleProductStatus(id: string) {
  const product = products.find(
    (item) => item.id === id
  );

  if (!product) {
    throw new Error("Product not found.");
  }

  updateProduct(id, {
    isActive: !product.isActive,
  });
}

export function adjustProductStock(
  productId: string,
  newStock: number,
  reason: string
) {
  const product = products.find(
    (item) => item.id === productId
  );

  if (!product) {
    throw new Error("Product not found.");
  }

  if (
    !Number.isSafeInteger(newStock) ||
    newStock < 0
  ) {
    throw new Error(
      "Stock must be a non-negative whole number."
    );
  }

  if (!reason.trim()) {
    throw new Error(
      "An adjustment reason is required."
    );
  }

  if (newStock === product.stock) {
    throw new Error(
      "The new stock quantity must be different."
    );
  }

  const movement: StockMovement = {
    id: crypto.randomUUID(),
    productId,
    productName: product.name,
    previousStock: product.stock,
    newStock,
    change: newStock - product.stock,
    reason: reason.trim(),
    createdAt: new Date().toISOString(),
  };

  persistProducts(
    products.map((item) =>
      item.id === productId
        ? { ...item, stock: newStock }
        : item
    ),
    [movement, ...stockMovements]
  );
}

export function formatPrice(price: number) {
  return new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
  }).format(price);
}

export function getProductById(id: string) {
  return products.find(
    (product) =>
      product.id === id &&
      product.isActive
  );
}

export function getProductSizes(
  product: Product
): string[] {
  return (
    product.sizes ??
    (product.category === "apparel"
      ? ["XS", "S", "M", "L", "XL", "XXL"]
      : ["One size"])
  );
}

export function getRelatedProducts(
  product: Product,
  limit = 4
): Product[] {
  return products
    .filter(
      (item) =>
        item.isActive &&
        item.id !== product.id
    )
    .sort(
      (a, b) =>
        Number(b.category === product.category) -
        Number(a.category === product.category)
    )
    .slice(0, limit);
}

export const LOW_STOCK_THRESHOLD = 5;

export function getStockStatus(stock: number) {
  if (stock === 0) return "OUT_OF_STOCK";

  if (stock <= LOW_STOCK_THRESHOLD) {
    return "LOW_STOCK";
  }

  return "IN_STOCK";
}
