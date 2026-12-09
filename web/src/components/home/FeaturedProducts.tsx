
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";

import ProductCard from "@/components/products/ProductCard";
import { products } from "@/data/product";

export default function FeaturedProducts() {
  const featuredProducts = products
    .filter(
      (product) =>
        product.isActive && product.isFeatured
    )
    .slice(0, 4);

  return (
    <section className="page-container section-spacing">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow mb-3">
            Everyday essentials
          </p>

          <h2 className="page-heading">
            Featured collection
          </h2>

          <p className="mt-3 max-w-lg text-sm text-muted-foreground">
            Discover merchandise made for your
            everyday campus experience.
          </p>
        </div>

        <Link
          to="/shop"
          className="inline-flex items-center gap-2 text-sm font-medium underline underline-offset-4 hover:text-muted-foreground"
        >
          View all
          <ArrowUpRight size={16} />
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-4 lg:gap-x-6">
        {featuredProducts.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
          />
        ))}
      </div>
    </section>
  );
}
