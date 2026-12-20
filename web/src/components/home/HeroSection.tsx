import ProductImage from "@/components/ui/product-image";

import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

const heroProducts = [
  {
    id: "hero-tshirt",
    name: "UC Ivory White T-Shirt",
    image: "/images/products/uc-tshirt.png",
  },
  {
    id: "hero-varsity",
    name: "UC Varsity Jacket",
    image: "/images/products/uc-varsity-jacket.png",
  },
  {
    id: "hero-hoodie",
    name: "UC Arctic White Hoodie",
    image: "/images/products/uc-hoodie.png",
  },
];

export default function HeroSection() {
  return (
    <section
      className="page-container pt-14 text-center md:pt-20"
      aria-labelledby="hero-heading"
    >
      <p className="eyebrow mb-5">
        The campus collection / UCverse
      </p>

      <h1
        id="hero-heading"
        className="display-heading mx-auto max-w-5xl"
      >
        Wear your pride.
        <br />
        Own your{" "}
        <span className="inline-block rounded-full border border-foreground px-[0.2em] pb-[0.06em]">
          identity.
        </span>
      </h1>

      <p className="mx-auto mt-6 max-w-lg text-sm leading-relaxed text-muted-foreground md:text-base">
        Your campus. Your community. Everyday essentials
        for every UC journey.
      </p>

      <Link
        to="/shop"
        className="mt-8 inline-flex min-h-12 items-center gap-5 rounded-lg bg-primary px-8 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-80"
      >
        SHOP NOW
        <ArrowRight size={18} />
      </Link>

      <div className="mx-auto mt-12 grid max-w-5xl grid-cols-3 items-end gap-2 sm:gap-5 md:mt-16">
        {heroProducts.map((product, index) => (
          <Link
            key={product.id}
            to="/shop"
            className={`group overflow-hidden rounded-t-full bg-secondary ${
              index === 1
                ? "aspect-[3/5]"
                : "aspect-[3/4]"
            }`}
          >
            <ProductImage
              src={product.image}
              alt={product.name}
              className="h-full w-full object-contain p-2 transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none sm:p-6"
            />
          </Link>
        ))}
      </div>
    </section>
  );
}
