
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { products } from "@/data/product";

export default function HeroSection() {
  return (
    <section
      className="page-container pt-14 text-center md:pt-20"
      aria-labelledby="hero-heading"
    >
      {/* Hero label */}
      <p className="eyebrow mb-5">
        The campus collection / UCverse
      </p>

      {/* Main heading */}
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

      {/* Description */}
      <p className="mx-auto mt-6 max-w-lg text-sm leading-relaxed text-muted-foreground md:text-base">
        Your campus. Your community. Everyday essentials
        for every UC journey.
      </p>

      {/* Shop button */}
      <Link
        to="/shop"
        className="mt-8 inline-flex min-h-12 items-center gap-5 rounded-lg bg-primary px-8 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-80"
      >
        SHOP NOW
        <ArrowRight size={18} />
      </Link>

      {/* Arch-shaped merchandise images */}
      <div className="mx-auto mt-12 grid max-w-5xl grid-cols-3 items-end gap-2 sm:gap-5 md:mt-16">
        {products.slice(0, 3).map((product, index) => (
          <Link
            key={product.id}
            to={`/shop?category=${product.category}`}
            className={`group overflow-hidden rounded-t-full bg-secondary ${
              index === 1
                ? "aspect-[3/5]"
                : "aspect-[3/4]"
            }`}
          >
            <img
              src={product.image}
              alt={product.name}
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none"
            />
          </Link>
        ))}
      </div>
    </section>
  );
}
