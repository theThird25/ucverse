
import { Link } from "react-router-dom";

import { FileText } from "lucide-react";

const terms = [
  {
    title: "Platform usage",
    content:
      "UCverse is a university merchandise platform intended to support product discovery, customer accounts and merchandise ordering.",
  },
  {
    title: "Customer accounts",
    content:
      "Customers are expected to provide accurate registration information and maintain the confidentiality of their account credentials.",
  },
  {
    title: "Product availability",
    content:
      "Products are subject to stock availability. Inactive products are not available for purchase, and out-of-stock products cannot be ordered.",
  },
  {
    title: "Ordering eligibility",
    content:
      "Customers must verify their registered email address before placing orders. Student delivery eligibility is subject to approved student verification.",
  },
  {
    title: "Payment methods",
    content:
      "Cash on pickup applies to eligible campus pickup orders. Delivery orders require online payment through an approved payment service.",
  },
  {
    title: "Fulfilment",
    content:
      "Orders may be fulfilled through campus pickup or eligible delivery. Final pickup locations, delivery areas and fulfilment schedules must be established before deployment.",
  },
  {
    title: "Cancellations and returns",
    content:
      "Official cancellation, refund and return procedures must be established and published before the platform accepts actual customer transactions.",
  },
  {
    title: "Prototype limitations",
    content:
      "Demonstration orders, verification decisions and payment records do not represent actual transactions or confirmed student eligibility.",
  },
  {
    title: "Changes to these terms",
    content:
      "The final terms and conditions will be reviewed and updated to reflect the approved operating procedures and applicable legal requirements.",
  },
];

export default function TermsPage() {
  return (
    <div>

      <section className="border-b bg-secondary/30">

        <div className="page-container py-16 md:py-24">

          <FileText className="mb-6 size-10" />

          <p className="eyebrow">
            UCverse legal
          </p>

          <h1 className="page-heading mt-4">
            Terms and conditions
          </h1>

          <p className="mt-4 text-muted-foreground">
            Intended conditions for using the UCverse platform.
          </p>

        </div>

      </section>

      <section className="page-container section-spacing">

        <article className="mx-auto max-w-3xl">

          <div className="mb-10 rounded-xl border bg-secondary/40 p-5 text-sm leading-relaxed text-muted-foreground">
            Draft terms — subject to operational
            and legal review before production use.
          </div>

          <div className="space-y-10">

            {terms.map((term, index) => (
              <section key={term.title}>

                <h2 className="text-xl font-semibold">
                  {index + 1}. {term.title}
                </h2>

                <p className="mt-4 leading-relaxed text-muted-foreground">
                  {term.content}
                </p>

              </section>
            ))}

          </div>

          <div className="mt-12 border-t pt-8">

            <Link
              to="/privacy"
              className="text-sm font-medium underline underline-offset-4"
            >
              View privacy policy
            </Link>

          </div>

        </article>

      </section>

    </div>
  );
}
