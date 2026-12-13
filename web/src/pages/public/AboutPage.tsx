
import { Link } from "react-router-dom";

import {
  ArrowUpRight,
  GraduationCap,
  ShieldCheck,
  ShoppingBag,
  UsersRound,
} from "lucide-react";

const values = [
  {
    icon: GraduationCap,
    title: "Campus identity",
    description:
      "Merchandise that represents university life, student identity and campus pride.",
  },
  {
    icon: ShoppingBag,
    title: "Accessible shopping",
    description:
      "A centralised digital storefront for discovering and purchasing campus merchandise.",
  },
  {
    icon: UsersRound,
    title: "Community first",
    description:
      "Connecting students, university members and customers through a shared merchandise experience.",
  },
  {
    icon: ShieldCheck,
    title: "Responsible access",
    description:
      "Account verification and eligibility-based services designed around customer requirements.",
  },
];

export default function AboutPage() {
  return (
    <div>

      {/* Hero */}

      <section className="bg-neutral-950 text-white">

        <div className="page-container py-20 md:py-32">

          <p className="text-xs font-medium uppercase tracking-[0.25em] text-neutral-400">
            The UCverse story
          </p>

          <h1 className="mt-8 max-w-5xl text-5xl font-bold leading-[0.95] tracking-tighter sm:text-7xl lg:text-9xl">
            More than
            <br />
            merchandise.
          </h1>

          <div className="mt-10 grid gap-8 md:grid-cols-2">

            <p className="max-w-xl text-base leading-relaxed text-neutral-400 md:text-lg">
              UCverse brings campus identity and
              digital commerce together in one
              accessible merchandise platform.
            </p>

            <div className="md:text-right">

              <Link
                to="/shop"
                className="inline-flex h-12 items-center gap-3 rounded-full bg-white px-7 text-sm font-semibold text-black hover:bg-neutral-200"
              >
                Explore the collection
                <ArrowUpRight className="size-4" />
              </Link>

            </div>

          </div>

        </div>

      </section>

      {/* Brand story */}

      <section className="page-container section-spacing">

        <div className="grid items-center gap-12 lg:grid-cols-2">

          <div className="grid grid-cols-2 gap-4">

            <img
              src="/images/products/uc-hoodie.png"
              alt="UCverse campus hoodie"
              className="aspect-[3/4] w-full rounded-t-full bg-secondary object-cover"
            />

            <img
              src="/images/products/uc-tshirt.png"
              alt="UCverse essential tee"
              className="mt-12 aspect-[3/4] w-full rounded-t-full bg-secondary object-cover"
            />

          </div>

          <div>

            <p className="eyebrow">
              Who we are
            </p>

            <h2 className="page-heading mt-4">
              Your campus.
              <br />
              Your identity.
              <br />
              Your universe.
            </h2>

            <p className="mt-6 leading-relaxed text-muted-foreground">
              UCverse is a university merchandise
              e-commerce platform designed to make
              campus products easier to discover,
              browse and purchase.
            </p>

            <p className="mt-4 leading-relaxed text-muted-foreground">
              From everyday apparel to accessories
              and campus essentials, the platform
              brings merchandise together in a
              convenient digital shopping experience.
            </p>

          </div>

        </div>

      </section>

      {/* Values */}

      <section className="border-y bg-secondary/30">

        <div className="page-container section-spacing">

          <p className="eyebrow">
            What drives us
          </p>

          <h2 className="page-heading mt-4">
            Built around community.
          </h2>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">

            {values.map((value) => {
              const Icon = value.icon;

              return (
                <article
                  key={value.title}
                  className="rounded-xl border bg-background p-6"
                >

                  <Icon className="mb-8 size-8" />

                  <h3 className="text-lg font-semibold">
                    {value.title}
                  </h3>

                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                    {value.description}
                  </p>

                </article>
              );
            })}

          </div>

        </div>

      </section>

      {/* Call to action */}

      <section className="page-container section-spacing text-center">

        <p className="eyebrow">
          Find your essentials
        </p>

        <h2 className="mt-4 text-4xl font-bold tracking-tight md:text-6xl">
          Wear your identity.
        </h2>

        <p className="mx-auto mt-5 max-w-lg text-muted-foreground">
          Discover apparel, accessories and everyday
          essentials from the UCverse collection.
        </p>

        <Link
          to="/shop"
          className="mt-8 inline-flex h-12 items-center gap-3 rounded-full bg-foreground px-8 text-sm font-semibold text-background"
        >
          Shop UCverse
          <ArrowUpRight className="size-4" />
        </Link>

      </section>

    </div>
  );
}
