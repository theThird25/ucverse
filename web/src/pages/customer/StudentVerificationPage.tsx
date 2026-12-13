import {
  useState,
} from "react";

import type {
  FormEvent,
} from "react";

import { Link } from "react-router-dom";

import { useQuery } from "@tanstack/react-query";

import {
  BadgeCheck,
  CircleAlert,
  Clock,
  RefreshCw,
  ShieldCheck,
  Store,
  Truck,
} from "lucide-react";

import { useAuth } from "@/hooks/useAuth";

import { auth } from "@/lib/firebase";

import {
  verificationService,
} from "@/services/verification.service";

import type {
  VerificationRecord,
} from "@/services/verification.service";

function VerificationContent() {
  const { user } = useAuth();

  const uid = user?.uid;

  const [studentNumber, setStudentNumber] =
    useState("");

  const [submitting, setSubmitting] =
    useState(false);

  const [error, setError] =
    useState("");

  const [success, setSuccess] =
    useState("");

  const eligibleAccount =
    Boolean(uid) &&
    user?.role === "CUSTOMER" &&
    user.emailVerified === true;

  const verificationQuery = useQuery<
    VerificationRecord | null,
    Error
  >({
    queryKey: [
      "customer",
      uid,
      "student-verification",
    ],

    queryFn: ({ signal }) =>
      verificationService.getMyVerification(
        signal
      ),

    enabled: eligibleAccount,

    staleTime: 0,

    retry: 1,

    refetchOnWindowFocus: true,

    refetchOnReconnect: true,
  });

  const record = eligibleAccount
    ? verificationQuery.data ?? null
    : null;

  const loading =
    eligibleAccount &&
    verificationQuery.isPending;

  const statusAvailable =
    eligibleAccount &&
    verificationQuery.isSuccess &&
    !verificationQuery.isFetching;

  const status =
    record?.status ?? "UNVERIFIED";

  const verified =
    status === "VERIFIED";

  const pending =
    status === "PENDING";

  const rejected =
    status === "REJECTED";

  const canSubmit =
    statusAvailable &&
    !verified &&
    !pending &&
    !submitting;

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (!canSubmit || !uid) {
      return;
    }

    const number = studentNumber.trim();

    if (
      number.length > 50 ||
      !/^\d+(?:-\d+)*$/.test(number)
    ) {
      setError(
        "Enter a valid student ID using numbers and hyphens."
      );

      return;
    }

    setSubmitting(true);
    setError("");
    setSuccess("");

    try {
      await verificationService.submit(
        number
      );

      if (auth.currentUser?.uid !== uid) {
        return;
      }

      setStudentNumber("");

      setSuccess(
        "Verification request submitted successfully."
      );

      await verificationQuery.refetch();

    } catch (exception) {
      if (auth.currentUser?.uid !== uid) {
        return;
      }

      setError(
        exception instanceof Error
          ? exception.message
          : "Unable to submit verification."
      );

      await verificationQuery.refetch();

    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">

      {/* Heading */}

      <section className="rounded-xl bg-neutral-950 p-8 text-white">

        <ShieldCheck className="mb-4 size-10" />

        <p className="text-xs uppercase tracking-widest">
          UCverse student services
        </p>

        <h1 className="mt-3 text-3xl font-bold">
          Student Verification
        </h1>

        <p className="mt-3 text-sm text-neutral-400">
          Verify your UC student ID to unlock
          eligible merchandise delivery.
        </p>

      </section>

      {/* Verification status */}

      <section className="rounded-xl border bg-background p-6">

        <div className="flex flex-wrap items-center justify-between gap-4">

          <h2 className="font-semibold">
            Verification status
          </h2>

          <button
            type="button"
            disabled={
              !eligibleAccount ||
              verificationQuery.isFetching ||
              submitting
            }
            onClick={() =>
              void verificationQuery.refetch()
            }
            className="flex items-center gap-2 text-sm disabled:opacity-50"
          >

            <RefreshCw
              className={`size-4 ${
                verificationQuery.isFetching
                  ? "animate-spin"
                  : ""
              }`}
            />

            Refresh

          </button>

        </div>

        {!eligibleAccount ? (

          <p className="mt-4 text-sm text-muted-foreground">
            Verify your email address to access
            student verification.
          </p>

        ) : loading ? (

          <p
            role="status"
            className="mt-4 text-sm text-muted-foreground"
          >
            Checking verification status...
          </p>

        ) : verificationQuery.isError ? (

          <div
            role="alert"
            className="mt-4 flex items-start gap-3 rounded-lg bg-red-50 p-4 text-sm text-red-700"
          >

            <CircleAlert className="size-5 shrink-0" />

            <p>
              Unable to retrieve verification status.
              Please refresh before submitting a request.
            </p>

          </div>

        ) : (

          <div className="mt-4 space-y-3">

            <span
              className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${
                verified
                  ? "bg-green-100 text-green-700"
                  : pending
                    ? "bg-amber-100 text-amber-700"
                    : rejected
                      ? "bg-red-100 text-red-700"
                      : "bg-secondary text-foreground"
              }`}
            >
              {status}
            </span>

            <p className="text-sm text-muted-foreground">

              {verified
                ? "Your UC student status is verified."
                : pending
                  ? "Your request is awaiting administrator review."
                  : rejected
                    ? "Your request was rejected. You may submit again."
                    : "You have not submitted a verification request."}

            </p>

            {record?.remarks && (

              <p className="rounded-lg bg-secondary p-3 text-sm">
                Remarks: {record.remarks}
              </p>

            )}

            {record?.submittedAt && (

              <p className="text-xs text-muted-foreground">
                Submitted:{" "}
                {new Date(
                  record.submittedAt
                ).toLocaleString("en-PH")}
              </p>

            )}

            {record?.reviewedAt && (

              <p className="text-xs text-muted-foreground">
                Reviewed:{" "}
                {new Date(
                  record.reviewedAt
                ).toLocaleString("en-PH")}
              </p>

            )}

          </div>

        )}

      </section>

      {/* Email verification requirement */}

      {!user?.emailVerified && (

        <section className="rounded-xl border border-amber-200 bg-amber-50 p-5 text-amber-900">

          <p className="font-semibold">
            Verify your email first
          </p>

          <p className="mt-2 text-sm">
            Email verification is required before
            submitting a student verification request.
          </p>

          <Link
            to="/verify-email"
            className="mt-3 inline-block text-sm underline"
          >
            Verify email
          </Link>

        </section>

      )}

      {/* Fulfillment information */}

      <div className="grid gap-4 md:grid-cols-2">

        <section className="rounded-xl border p-6">

          <Store className="mb-3 size-7" />

          <h3 className="font-semibold">
            Campus pickup
          </h3>

          <p className="mt-2 text-sm text-muted-foreground">
            Available to customers with verified email.
          </p>

        </section>

        <section className="rounded-xl border p-6">

          <Truck className="mb-3 size-7" />

          <h3 className="font-semibold">
            Student delivery
          </h3>

          <p className="mt-2 text-sm text-muted-foreground">

            {verified &&
            eligibleAccount &&
            verificationQuery.isSuccess
              ? "You meet the student verification requirement."
              : "Available only to verified UC students."}

          </p>

        </section>

      </div>

      {/* Approved application */}

      {verified &&
        verificationQuery.isSuccess && (

        <section className="flex gap-4 rounded-xl border border-green-200 bg-green-50 p-6 text-green-900">

          <BadgeCheck className="size-7 shrink-0" />

          <div>

            <h3 className="font-semibold">
              Student verification approved
            </h3>

            <p className="mt-2 text-sm">
              You can select eligible delivery
              options during checkout.
            </p>

            <Link
              to="/shop"
              className="mt-4 inline-block text-sm font-medium underline"
            >
              Explore merchandise
            </Link>

          </div>

        </section>

      )}

      {/* Pending application */}

      {pending &&
        verificationQuery.isSuccess && (

        <section className="flex gap-4 rounded-xl border p-6">

          <Clock className="size-6 shrink-0" />

          <div>

            <h3 className="font-semibold">
              Application under review
            </h3>

            <p className="mt-2 text-sm text-muted-foreground">
              Please wait for administrator approval.
              You can refresh this page to check
              your application status.
            </p>

          </div>

        </section>

      )}

      {/* Application form */}

      {eligibleAccount &&
        verificationQuery.isSuccess &&
        !verified &&
        !pending && (

        <section className="rounded-xl border p-6">

          <h2 className="text-lg font-semibold">
            Student application
          </h2>

          <p className="mt-2 text-sm text-muted-foreground">
            Enter your UC student ID number.
            No document upload is required.
          </p>

          <form
            onSubmit={handleSubmit}
            className="mt-6 space-y-5"
          >

            <label className="block">

              <span className="mb-2 block text-sm font-medium">
                Full name
              </span>

              <input
                value={user?.name ?? ""}
                readOnly
                className="h-12 w-full rounded-lg border bg-secondary/40 px-4 text-sm"
              />

            </label>

            <label className="block">

              <span className="mb-2 block text-sm font-medium">
                Email address
              </span>

              <input
                value={user?.email ?? ""}
                readOnly
                className="h-12 w-full rounded-lg border bg-secondary/40 px-4 text-sm"
              />

            </label>

            <label className="block">

              <span className="mb-2 block text-sm font-medium">
                Student ID number
              </span>

              <input
                required
                type="text"
                autoComplete="off"
                maxLength={50}
                disabled={!canSubmit}
                value={studentNumber}
                onChange={(event) => {
                  setStudentNumber(
                    event.target.value
                  );

                  setError("");
                }}
                placeholder="Enter your student ID"
                className="h-12 w-full rounded-lg border bg-background px-4 text-sm"
              />

            </label>

            <button
              type="submit"
              disabled={
                !canSubmit ||
                !studentNumber.trim()
              }
              className="h-12 w-full rounded-lg bg-foreground text-sm font-medium text-background disabled:opacity-40"
            >

              {submitting
                ? "Submitting..."
                : "Submit verification request"}

            </button>

          </form>

        </section>

      )}

      {/* Feedback */}

      {error && (

        <p
          role="alert"
          className="rounded-lg bg-red-50 p-4 text-sm text-red-700"
        >
          {error}
        </p>

      )}

      {success && (

        <p
          role="status"
          className="rounded-lg bg-green-50 p-4 text-sm text-green-700"
        >
          {success}
        </p>

      )}

    </div>
  );
}

export default function StudentVerificationPage() {
  const { user } = useAuth();

  return (
    <VerificationContent
      key={user?.uid ?? "guest"}
    />
  );
}