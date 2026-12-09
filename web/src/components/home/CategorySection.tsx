
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";

const categories = [
  {
    id: "apparel",
    name: "Apparel",
    description: "Wear your campus identity.",
    image: "/images/products/hoodie.svg",
  },
  {
    id: "accessories",
    name: "Accessories",
    description: "Complete your everyday look.",
    image: "/images/products/tote.svg",
  },
  {
    id: "essentials",
    name: "Essentials",
    description: "Made for your daily routine.",
    image: "/images/products/tumbler.svg",
  },
];

export default function CategorySection() {
  return (
    <section className="bg-secondary">
      <div className="page-container section-spacing">

        {/* Section heading */}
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

        {/* Category cards */}
        <div className="grid gap-4 sm:grid-cols-3 lg:gap-6">
          {categories.map((category) => (
            <Link
              key={category.id}
              to={`/shop?category=${category.id}`}
              className="group overflow-hidden rounded-lg bg-background"
            >
              <div className="aspect-[5/4] overflow-hidden">
                <img
                  src={category.image}
                  alt={category.name}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none"
                />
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
                  className="shrink-0 transition-transform group-hover:-translate-y-1 group-hover:translate-x-1 motion-reduce:transition-none"
                />
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
