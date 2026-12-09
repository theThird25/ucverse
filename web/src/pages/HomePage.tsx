
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

import HeroSection from "@/components/home/HeroSection";
import FeaturedProducts from "@/components/home/FeaturedProducts";
import CategorySection from "@/components/home/CategorySection";

export default function HomePage() {
  return (
    <>
      {/* Main hero */}
      <HeroSection />

      {/* Featured merchandise */}
      <FeaturedProducts />

      {/* Merchandise categories */}
      <CategorySection />

      {/* Campus community campaign */}
      <section className="page-container section-spacing">
        <div className="relative overflow-hidden rounded-xl bg-primary px-6 py-16 text-center text-primary-foreground md:py-24">

          <p className="eyebrow mb-5 text-neutral-300">
            The UCverse community
          </p>

          <h2 className="page-heading mx-auto max-w-2xl">
            More than merchandise.
            <br />
            It's your identity.
          </h2>

          <p className="mx-auto mt-5 max-w-md text-sm leading-relaxed text-neutral-300 md:text-base">
            Celebrate the people, places and experiences
            that make your campus journey yours.
          </p>

          <Link
            to="/about"
            className="mt-8 inline-flex min-h-12 items-center gap-4 rounded-lg bg-white px-7 text-sm font-semibold text-black transition-colors hover:bg-neutral-200"
          >
            Discover UCverse
            <ArrowRight size={18} />
          </Link>
        </div>
      </section>
    </>
  );
}
