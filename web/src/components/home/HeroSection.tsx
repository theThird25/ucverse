import { useState } from "react";
import { Link } from "react-router-dom";

export default function HeroSection() {
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <section aria-labelledby="hero-heading">

      {/* Campaign image */}
      <div className="w-full">

        {!imageFailed ? (
          <picture className="block">

            {/* Mobile image */}
            <source
              media="(max-width: 767px)"
              srcSet="/images/hero/hero-mobile.webp"
            />

            {/* Desktop image */}
            <img
              src="/images/hero/hero-desktop.webp"
              alt="UCverse campus merchandise collection"
              className="aspect-[3/4] w-full object-cover object-center md:aspect-[21/10] md:max-h-[720px]"
              fetchPriority="high"
              loading="eager"
              onError={() => setImageFailed(true)}
            />

          </picture>
        ) : (

          /* Temporary fallback */
          <div className="flex aspect-[3/4] w-full flex-col items-center justify-center bg-[#003b71] px-6 text-center text-white md:aspect-[21/10] md:max-h-[720px]">

            <span className="mb-4 text-xs font-medium uppercase tracking-[0.3em]">
              The Campus Collection
            </span>

            <span className="text-6xl font-black italic tracking-tighter sm:text-8xl lg:text-[140px]">
              UCverse.
            </span>

            <span className="mt-4 text-sm uppercase tracking-widest">
              Made for your journey
            </span>

          </div>
        )}

      </div>

      {/* Hero content */}
      <div className="page-container flex flex-col items-center py-10 text-center md:py-16">

        <p className="eyebrow mb-4">
          The UCverse Collection
        </p>

        <h1
          id="hero-heading"
          className="display-heading uppercase"
        >
          Wear Your Pride.
        </h1>

        <p className="mt-5 max-w-xl text-sm leading-relaxed text-muted-foreground md:text-base">

          Your campus. Your community. Your identity.

          <br className="hidden sm:block" />

          Discover essentials made for every UC journey.

        </p>

        {/* Call-to-action buttons */}
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">

          <Link
            to="/shop"
            className="inline-flex h-12 items-center justify-center rounded-full bg-primary px-7 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/80"
          >
            Shop Collection
          </Link>

          <Link
            to="/about"
            className="inline-flex h-12 items-center justify-center rounded-full border border-border px-7 text-sm font-semibold transition-colors hover:bg-secondary"
          >
            Explore UCverse
          </Link>

        </div>
      </div>
    </section>
  );
}