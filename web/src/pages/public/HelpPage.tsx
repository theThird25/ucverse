
import { useState } from "react";

import { Link } from "react-router-dom";

import {
  Search,
  Plus,
  Minus,
  ShoppingBag,
  Truck,
  CreditCard,
  UserRound,
  GraduationCap,
  ArrowUpRight,
  CircleHelp,
} from "lucide-react";

const categories = [
  { name: "All", icon: CircleHelp },
  { name: "Orders", icon: ShoppingBag },
  { name: "Delivery", icon: Truck },
  { name: "Payments", icon: CreditCard },
  { name: "Account", icon: UserRound },
  { name: "Verification", icon: GraduationCap },
];

const faqs = [
  {
    id: 1,
    category: "Orders",
    question: "How do I place an order?",
    answer:
      "Browse the shop, select your product and available size, add it to your shopping bag and proceed to checkout. A verified email address is required before placing an order.",
  },
  {
    id: 2,
    category: "Orders",
    question: "How can I view my orders?",
    answer:
      "Sign in to your account and open My Orders from the customer dashboard. Actual order history will become available when the order API is connected.",
  },
  {
    id: 3,
    category: "Orders",
    question: "What happens when a product is out of stock?",
    answer:
      "Out-of-stock products may remain visible in the catalogue, but they cannot be added to your shopping bag.",
  },
  {
    id: 4,
    category: "Delivery",
    question: "Who is eligible for delivery?",
    answer:
      "Verified UC students are eligible for delivery, subject to the applicable fulfilment requirements.",
  },
  {
    id: 5,
    category: "Delivery",
    question: "Can non-UC customers purchase merchandise?",
    answer:
      "Yes. Non-UC customers with verified email addresses can purchase merchandise using campus pickup.",
  },
  {
    id: 6,
    category: "Payments",
    question: "Can I pay when collecting my order?",
    answer:
      "Cash on pickup is available for eligible campus pickup orders. Delivery orders require online payment.",
  },
  {
    id: 7,
    category: "Payments",
    question: "Is online payment currently available?",
    answer:
      "The current frontend contains a payment interface preview. Actual online transactions will be enabled after secure payment integration.",
  },
  {
    id: 8,
    category: "Account",
    question: "What if I forget my password?",
    answer:
      "Select Forgot Password on the sign-in page and enter your registered email address to request a password reset link.",
  },
  {
    id: 9,
    category: "Account",
    question: "Why do I need to verify my email?",
    answer:
      "Email verification confirms access to your registered email address and is required before ordering merchandise.",
  },
  {
    id: 10,
    category: "Verification",
    question: "How do I verify my student status?",
    answer:
      "Open Student Verification from your customer dashboard. The application and supporting document submission process will be enabled when the verification backend is connected.",
  },
  {
    id: 11,
    category: "Verification",
    question: "Can I order while my verification is pending?",
    answer:
      "Customers with verified email addresses can use campus pickup while student verification is pending. Delivery requires approved student verification.",
  },
];

export default function HelpPage() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");

  const [expanded, setExpanded] =
    useState<number[]>([]);

  const query = search.trim().toLowerCase();

  const filtered = faqs.filter(
    (faq) =>
      (
        category === "All" ||
        faq.category === category
      ) &&
      (
        faq.question.toLowerCase().includes(query) ||
        faq.answer.toLowerCase().includes(query)
      )
  );

  function toggleQuestion(id: number) {
    setExpanded((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id]
    );
  }

  return (
    <div>

      <section className="bg-neutral-950 py-20 text-white md:py-28">

        <div className="page-container text-center">

          <p className="text-xs uppercase tracking-[0.25em] text-neutral-400">
            Customer support
          </p>

          <h1 className="mt-5 text-5xl font-bold tracking-tight md:text-7xl">
            How can we help?
          </h1>

          <p className="mt-5 text-sm text-neutral-400">
            Find answers to frequently asked questions.
          </p>

          <div className="relative mx-auto mt-8 max-w-xl">

            <Search className="absolute left-5 top-5 size-5 text-neutral-500" />

            <input
              aria-label="Search frequently asked questions"
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
              placeholder="Search for an answer..."
              className="h-16 w-full rounded-xl bg-white pl-14 pr-5 text-sm text-black"
            />

          </div>

        </div>

      </section>

      <section className="page-container section-spacing">

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">

          {categories.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.name}
                type="button"
                aria-pressed={category === item.name}
                onClick={() => setCategory(item.name)}
                className={`flex flex-col items-center gap-4 rounded-xl border p-5 text-sm font-medium transition-colors ${
                  category === item.name
                    ? "border-foreground bg-foreground text-background"
                    : "bg-background hover:bg-secondary"
                }`}
              >
                <Icon className="size-6" />
                {item.name}
              </button>
            );
          })}

        </div>

        <div className="mx-auto mt-16 max-w-3xl">

          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">

            <h2 className="text-2xl font-bold tracking-tight">
              Frequently asked questions
            </h2>

            <span className="text-xs text-muted-foreground">
              {filtered.length} results
            </span>

          </div>

          {filtered.length > 0 ? (
            <div className="divide-y border-y">

              {filtered.map((faq) => {
                const isOpen = expanded.includes(faq.id);

                return (
                  <article key={faq.id}>

                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={`faq-${faq.id}`}
                      onClick={() =>
                        toggleQuestion(faq.id)
                      }
                      className="flex w-full items-center justify-between gap-5 py-6 text-left"
                    >

                      <span className="text-sm font-semibold md:text-base">
                        {faq.question}
                      </span>

                      {isOpen ? (
                        <Minus className="size-5 shrink-0" />
                      ) : (
                        <Plus className="size-5 shrink-0" />
                      )}

                    </button>

                    {isOpen && (
                      <p
                        id={`faq-${faq.id}`}
                        className="pb-6 pr-8 text-sm leading-relaxed text-muted-foreground"
                      >
                        {faq.answer}
                      </p>
                    )}

                  </article>
                );
              })}

            </div>
          ) : (
            <div className="rounded-xl border p-12 text-center">

              <Search className="mx-auto size-9 text-muted-foreground" />

              <h3 className="mt-4 font-semibold">
                No matching answers
              </h3>

              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setCategory("All");
                }}
                className="mt-4 text-sm underline"
              >
                Clear filters
              </button>

            </div>
          )}

        </div>

      </section>

      <section className="border-t bg-secondary/30">

        <div className="page-container section-spacing">

          <h2 className="text-3xl font-bold tracking-tight">
            Quick assistance
          </h2>

          <div className="mt-8 grid gap-4 md:grid-cols-3">

            {[
              {
                title: "My orders",
                description: "View your account order history.",
                path: "/account/orders",
                icon: ShoppingBag,
              },
              {
                title: "Student verification",
                description: "Learn about student eligibility.",
                path: "/account/verification",
                icon: GraduationCap,
              },
              {
                title: "Account security",
                description: "Manage access to your account.",
                path: "/account/security",
                icon: UserRound,
              },
            ].map((item) => {
              const Icon = item.icon;

              return (
                <Link
                  key={item.title}
                  to={item.path}
                  className="rounded-xl border bg-background p-6 transition-colors hover:bg-secondary"
                >

                  <div className="flex items-center justify-between">
                    <Icon className="size-7" />
                    <ArrowUpRight className="size-5" />
                  </div>

                  <h3 className="mt-6 font-semibold">
                    {item.title}
                  </h3>

                  <p className="mt-2 text-sm text-muted-foreground">
                    {item.description}
                  </p>

                </Link>
              );
            })}

          </div>

        </div>

      </section>

    </div>
  );
}
