import ProductCard from "@/components/products/ProductCard";

import type {
  StoreProduct,
} from "@/types/storefront.types";

interface Props {
  products: StoreProduct[];
}

export default function ProductGrid({
  products,
}: Props) {
  const visibleProducts = products.filter(
    (product) => product.isActive
  );

  if (visibleProducts.length === 0) {
    return null;
  }

  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 xl:grid-cols-4">

      {visibleProducts.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
        />
      ))}

    </div>
  );
}