
import {
  GraduationCap,
  ShieldCheck,
  Truck,
  Store,
  FileText,
  Clock,
  LockKeyhole,
  Mail,
} from "lucide-react";

import { Link } from "react-router-dom";

import { useAuth } from "@/hooks/useAuth";

import AccountPageHeading from "@/components/account/AccountPageHeading";

export default function StudentVerificationPage() {
  const { user } = useAuth();

  const steps = [
    {
      number: "01",
      title: "Provide student information",
      description:
        "Enter your current student number, programme and campus.",
    },
    {
      number: "02",
      title: "Submit supporting documents",
      description:
        "Provide the required proof of current university enrolment.",
    },
    {
      number: "03",
      title: "Wait for administrative review",
      description:
        "An authorised administrator reviews your application.",
    },
    {
      number: "04",
      title: "Receive your verification result",
      description:
        "Approved students become eligible for student delivery services.",
    },
  ];

  return (
    <div className="space-y-6">

      <AccountPageHeading
        title="Student verification"
        description="Verify your university student status and access eligible student services."
      />

      <section className="relative overflow-hidden rounded-2xl bg-neutral-950 p-7 text-white md:p-10">

        <div className="absolute -right-12 -top-12 size-64 rounded-full border border-white/10" />

        <div className="relative max-w-xl">

          <GraduationCap className="mb-6 size-10" />

          <p className="text-xs uppercase tracking-widest text-neutral-400">
            UCverse student access
          </p>

          <h2 className="mt-3 text-3xl font-bold tracking-tight md:text-4xl">
            Your campus.
            <br />
            More possibilities.
          </h2>

          <p className="mt-4 text-sm leading-relaxed text-neutral-400">
            Verified UC students can access eligible
            delivery services in addition to campus
            merchandise collection.
          </p>

        </div>

      </section>

      <section className="rounded-xl border bg-background p-6">

        <div className="flex items-start gap-4">

          <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-secondary">
            <Clock className="size-6" />
          </div>

          <div>

            <h3 className="font-semibold">
              Verification status
            </h3>

            <p className="mt-2 text-sm text-muted-foreground">
              Your actual verification status will
              appear here once the customer
              verification API is connected.
            </p>

            <span className="mt-3 inline-flex rounded-full border bg-secondary px-3 py-1 text-xs font-medium">
              Status unavailable
            </span>

          </div>

        </div>

      </section>

      {!user?.emailVerified && (
        <section className="flex flex-wrap items-center gap-4 rounded-xl border border-amber-200 bg-amber-50 p-5 text-amber-900">

          <Mail className="size-6 shrink-0" />

          <div className="flex-1">

            <p className="text-sm font-semibold">
              Verify your email address
            </p>

            <p className="mt-1 text-xs">
              Email verification is required before
              accessing ordering services.
            </p>

          </div>

          <Link
            to="/verify-email"
            className="rounded-lg border border-amber-300 px-4 py-2 text-xs font-medium"
          >
            Verify email
          </Link>

        </section>
      )}

      <div className="grid gap-4 md:grid-cols-2">

        <section className="rounded-xl border bg-background p-6">

          <Store className="mb-4 size-7" />

          <h3 className="font-semibold">
            Campus pickup
          </h3>

          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            Available to eligible customers with
            verified email addresses.
          </p>

        </section>

        <section className="rounded-xl border bg-background p-6">

          <Truck className="mb-4 size-7" />

          <h3 className="font-semibold">
            Student delivery
          </h3>

          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            Available to verified UC students,
            subject to delivery requirements.
          </p>

        </section>

      </div>

      <section className="rounded-xl border bg-background p-6">

        <h2 className="text-lg font-semibold">
          Verification process
        </h2>

        <div className="mt-6 space-y-6">

          {steps.map((step) => (
            <div
              key={step.number}
              className="flex gap-4"
            >

              <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-secondary text-xs font-bold">
                {step.number}
              </div>

              <div>

                <h3 className="text-sm font-semibold">
                  {step.title}
                </h3>

                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                  {step.description}
                </p>

              </div>

            </div>
          ))}

        </div>

      </section>

      <section className="rounded-xl border bg-background p-6">

        <div className="mb-6 flex items-center gap-3">

          <ShieldCheck className="size-6" />

          <div>

            <h2 className="text-lg font-semibold">
              Student application
            </h2>

            <p className="mt-1 text-xs text-muted-foreground">
              Form preview — submission is not yet enabled.
            </p>

          </div>

        </div>

        <fieldset disabled className="space-y-5">

          <div className="grid gap-5 md:grid-cols-2">

            <label className="block">

              <span className="mb-2 block text-sm font-medium">
                Full name
              </span>

              <input
                value={user?.name || ""}
                readOnly
                className="h-12 w-full rounded-lg border bg-secondary/40 px-4 text-sm"
              />

            </label>

            <label className="block">

              <span className="mb-2 block text-sm font-medium">
                Email address
              </span>

              <input
                value={user?.email || ""}
                readOnly
                className="h-12 w-full rounded-lg border bg-secondary/40 px-4 text-sm"
              />

            </label>

            <label className="block">

              <span className="mb-2 block text-sm font-medium">
                Student number
              </span>

              <input
                placeholder="Enter student number"
                className="h-12 w-full rounded-lg border bg-background px-4 text-sm"
              />

            </label>

            <label className="block">

              <span className="mb-2 block text-sm font-medium">
                Programme
              </span>

              <input
                placeholder="Enter your programme"
                className="h-12 w-full rounded-lg border bg-background px-4 text-sm"
              />

            </label>

          </div>

          <label className="block">

            <span className="mb-2 block text-sm font-medium">
              University campus
            </span>

            <input
              placeholder="Enter your campus"
              className="h-12 w-full rounded-lg border bg-background px-4 text-sm"
            />

          </label>

          <div className="rounded-xl border border-dashed p-8 text-center">

            <FileText className="mx-auto size-9 text-muted-foreground" />

            <p className="mt-3 text-sm font-semibold">
              Supporting student document
            </p>

            <p className="mt-2 text-xs text-muted-foreground">
              Secure upload will be enabled during
              backend integration.
            </p>

          </div>

          <button
            type="button"
            disabled
            className="flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-foreground text-sm font-medium text-background opacity-40"
          >
            <LockKeyhole className="size-4" />
            Submit verification request
          </button>

        </fieldset>

        <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
          Please do not submit actual student documents
          or identification numbers to this prototype.
        </p>

      </section>

    </div>
  );
}
