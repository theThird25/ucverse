
import { Link } from "react-router-dom";

import { ShieldCheck } from "lucide-react";

const sections = [
  {
    title: "Overview",
    content:
      "This draft describes the intended handling of personal information within the UCverse platform. The final policy must reflect the actual deployed system and its approved data processing practices.",
  },
  {
    title: "Information collected",
    content:
      "The platform may process account information, contact details, delivery addresses, order records and student verification information where necessary to provide its services.",
  },
  {
    title: "Purpose of processing",
    content:
      "Information is intended to support account management, order fulfilment, customer assistance, student eligibility verification and platform security.",
  },
  {
    title: "Authentication",
    content:
      "UCverse uses Firebase Authentication for account authentication. Authentication-related information is processed according to the configured authentication service.",
  },
  {
    title: "Student verification",
    content:
      "Student verification information must be collected and reviewed through authorised and secure processes. Actual student documents should not be submitted to the current frontend prototype.",
  },
  {
    title: "Browser storage",
    content:
      "The current prototype uses browser storage for shopping bag contents, favourites and fictional demonstration records. Browser storage must not be treated as a secure repository for sensitive personal information.",
  },
  {
    title: "Data retention and security",
    content:
      "Final retention periods, access controls, deletion procedures and security safeguards must be established before production deployment.",
  },
  {
    title: "Data subject rights",
    content:
      "The final privacy policy must explain applicable rights, including access, correction and other rights provided under the Philippine Data Privacy Act of 2012.",
  },
  {
    title: "Contact information",
    content:
      "Official privacy contact details and procedures for submitting privacy-related requests will be provided before the platform is released for production use.",
  },
];

export default function PrivacyPage() {
  return (
    <div>

      <section className="border-b bg-secondary/30">

        <div className="page-container py-16 md:py-24">

          <ShieldCheck className="mb-6 size-10" />

          <p className="eyebrow">
            UCverse legal
          </p>

          <h1 className="page-heading mt-4">
            Privacy policy
          </h1>

          <p className="mt-4 max-w-xl text-muted-foreground">
            Information about the intended collection
            and processing of personal data.
          </p>

        </div>

      </section>

      <section className="page-container section-spacing">

        <div className="grid gap-12 lg:grid-cols-[250px_1fr]">

          <aside className="hidden lg:block">

            <nav className="sticky top-28 space-y-4">

              <p className="mb-6 text-xs font-semibold uppercase tracking-widest">
                Contents
              </p>

              {sections.map((section, index) => (
                <a
                  key={section.title}
                  href={`#privacy-${index}`}
                  className="block text-sm text-muted-foreground hover:text-foreground"
                >
                  {section.title}
                </a>
              ))}

            </nav>

          </aside>

          <article className="max-w-3xl">

            <div className="mb-10 rounded-xl border bg-secondary/40 p-5 text-sm leading-relaxed text-muted-foreground">
              Draft policy — for prototype purposes only.
              This policy requires review and approval
              before production deployment.
            </div>

            <div className="space-y-10">

              {sections.map((section, index) => (
                <section
                  key={section.title}
                  id={`privacy-${index}`}
                  className="scroll-mt-28"
                >

                  <h2 className="text-xl font-semibold">
                    {index + 1}. {section.title}
                  </h2>

                  <p className="mt-4 leading-relaxed text-muted-foreground">
                    {section.content}
                  </p>

                </section>
              ))}

            </div>

            <div className="mt-12 border-t pt-8">

              <Link
                to="/terms"
                className="text-sm font-medium underline underline-offset-4"
              >
                View terms and conditions
              </Link>

            </div>

          </article>

        </div>

      </section>

    </div>
  );
}
