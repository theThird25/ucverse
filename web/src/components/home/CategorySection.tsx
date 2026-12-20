import ProductImage from "@/components/ui/product-image";

import { ArrowUpRight, Tags } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
  publicApiRequest,
} from "@/services/public-api.service";

import type {
  StoreCategory,
} from "@/types/storefront.types";

const categoryImages: Record<string, string> = {
  apparel: "/images/products/uc-hoodie.png",
  accessories: "/images/products/demo-placeholder.svg",
  drinkware: "/images/products/uc-tumbler.png",
  essentials: "/images/products/uc-tumbler.png",
};

export default function CategorySection() {
  const [categories, setCategories] =
    useState<StoreCategory[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function loadCategories() {
      try {
        const result =
          await publicApiRequest<StoreCategory[]>(
            "/categories",
            controller.signal
          );

        if (!controller.signal.aborted) {
          setCategories(
            result.filter(category => category.isActive)
          );
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load categories."
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void loadCategories();

    return () => controller.abort();
  }, []);

  return (
    <section className="bg-secondary">
      <div className="page-container section-spacing">
        <div className="mb-8">
          <p className="eyebrow mb-3">
            Find your essentials
          </p>

          <h2 className="page-heading">
            Shop by category
          </h2>

          <p className="mt-3 text-sm text-muted-foreground">
            Find something that fits your campus lifestyle.
          </p>
        </div>

        {loading ? (
          <div className="grid gap-4 sm:grid-cols-3">
            {[1, 2, 3].map(item => (
              <div
                key={item}
                className="aspect-[5/4] animate-pulse rounded-lg bg-background"
              />
            ))}
          </div>
        ) : error ? (
          <div className="rounded-lg bg-background p-6">
            <p className="text-sm text-muted-foreground">
              Categories are temporarily unavailable.
            </p>

            <Link
              to="/shop"
              className="mt-3 inline-block text-sm font-semibold underline"
            >
              Browse all merchandise
            </Link>
          </div>
        ) : categories.length === 0 ? (
          <p className="py-8 text-sm text-muted-foreground">
            Merchandise categories will be available soon.
          </p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-3 lg:gap-6">
            {categories.map(category => (
              <Link
                key={category.id}
                to={`/shop?category=${encodeURIComponent(category.id)}`}
                className="group overflow-hidden rounded-lg bg-background"
              >
                <div className="flex aspect-[5/4] items-center justify-center overflow-hidden">
                  {categoryImages[category.id] ? (
                    <ProductImage
                      src={categoryImages[category.id]}
                      alt={category.name}
                      loading="lazy"
                      className="h-full w-full object-contain p-6 transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none"
                    />
                  ) : (
                    <Tags className="size-16 text-muted-foreground" />
                  )}
                </div>

                <div className="flex items-center justify-between gap-3 p-5">
                  <div>
                    <h3 className="text-lg font-semibold">
                      {category.name}
                    </h3>

                    <p className="mt-1 text-xs text-muted-foreground">
                      {category.description}
                    </p>
                  </div>

                  <ArrowUpRight
                    size={22}
                    className="shrink-0 transition-transform group-hover:-translate-y-1 group-hover:translate-x-1"
                  />
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
