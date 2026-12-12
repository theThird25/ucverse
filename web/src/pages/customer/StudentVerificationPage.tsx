import type { FormEvent } from "react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
  Clock,
  RefreshCw,
  ShieldCheck,
  Store,
  Truck,
} from "lucide-react";

import { useAuth } from "@/hooks/useAuth";

import {
  verificationService,
} from "@/services/verification.service";

import type {
  VerificationRecord,
} from "@/services/verification.service";

export default function StudentVerificationPage() {
  const { user } = useAuth();

  const [record, setRecord] =
    useState<VerificationRecord | null>(null);

  const [studentNumber, setStudentNumber] =
    useState("");

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [refresh, setRefresh] = useState(0);

  const uid = user?.uid;

  useEffect(() => {
    setRecord(null);
    setError("");
    setSuccess("");
    setStudentNumber("");

    if (!uid) {
      setLoading(false);
      return;
    }

    const controller = new AbortController();

    setLoading(true);

    verificationService
      .getMyVerification(controller.signal)
      .then((result) => {
        if (!controller.signal.aborted) {
          setRecord(result ?? null);
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setError(
            "Unable to retrieve verification status."
          );
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [uid, refresh]);

  const status = record?.status ?? "UNVERIFIED";

  const verified = status === "VERIFIED";
  const pending = status === "PENDING";
  const rejected = status === "REJECTED";

  const canSubmit =
    user?.role === "CUSTOMER" &&
    user.emailVerified &&
    !verified &&
    !pending &&
    !loading;

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();

    if (!canSubmit || submitting) return;

    const number = studentNumber.trim();

    if (!/^[0-9-]{1,50}$/.test(number)) {
      setError("Enter a valid student ID number.");
      return;
    }

    setSubmitting(true);
    setError("");
    setSuccess("");

    try {
      const result =
        await verificationService.submit(number);

      setRecord(result);
      setStudentNumber("");

      setSuccess(
        "Verification request submitted successfully."
      );
    } catch (exception) {
      setError(
        exception instanceof Error
          ? exception.message
          : "Unable to submit verification."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">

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
          merchandise delivery.
        </p>

      </section>

      <section className="rounded-xl border bg-background p-6">

        <div className="flex items-center justify-between">

          <h2 className="font-semibold">
            Verification status
          </h2>

          <button
            type="button"
            disabled={loading || submitting}
            onClick={() => setRefresh((value) => value + 1)}
            className="flex items-center gap-2 text-sm"
          >
            <RefreshCw className="size-4" />
            Refresh
          </button>

        </div>

        {loading ? (
          <p className="mt-4 text-sm text-muted-foreground">
            Checking verification status...
          </p>
        ) : error && !record ? (
          <p className="mt-4 text-sm text-red-600">
            Status unavailable. Please refresh.
          </p>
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

          </div>
        )}

      </section>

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
            {verified
              ? "You meet the student verification requirement."
              : "Available only to verified UC students."}
          </p>

        </section>

      </div>

      {pending && (
        <section className="flex gap-4 rounded-xl border p-6">

          <Clock className="size-6 shrink-0" />

          <div>
            <h3 className="font-semibold">
              Application under review
            </h3>

            <p className="mt-2 text-sm text-muted-foreground">
              Please wait for administrator approval.
            </p>
          </div>

        </section>
      )}

      {!verified && !pending && (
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
                maxLength={50}
                disabled={!canSubmit || submitting}
                value={studentNumber}
                onChange={(event) =>
                  setStudentNumber(event.target.value)
                }
                placeholder="Enter your student ID"
                className="h-12 w-full rounded-lg border bg-background px-4 text-sm"
              />

            </label>

            <button
              type="submit"
              disabled={
                !canSubmit ||
                submitting ||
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

      {error && (
        <p role="alert" className="rounded-lg bg-red-50 p-4 text-sm text-red-700">
          {error}
        </p>
      )}

      {success && (
        <p role="status" className="rounded-lg bg-green-50 p-4 text-sm text-green-700">
          {success}
        </p>
      )}

    </div>
  );
}