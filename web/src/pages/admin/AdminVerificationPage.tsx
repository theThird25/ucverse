import { useSearchParams } from "react-router-dom";
import { useEffect, useState } from "react";

import {
  BadgeCheck,
  Clock,
  GraduationCap,
  RefreshCw,
  XCircle,
} from "lucide-react";

import {
  verificationService,
} from "@/services/verification.service";

import type {
  VerificationRecord,
} from "@/services/verification.service";

export default function AdminVerificationPage() {
  const [params, setParams] = useSearchParams();
  const customerId = params.get("customer");
  const [requests, setRequests] =
    useState<VerificationRecord[]>([]);

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");

  const [selectedId, setSelectedId] =
    useState<string | null>(null);

  const [remarks, setRemarks] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  function reloadData() {
    setLoading(true);
    setError("");
    setRefresh(previous => previous + 1);
  }

  const [refresh, setRefresh] = useState(0);

  useEffect(() => {
    const controller = new AbortController();


    verificationService
      .getAll(controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) {
          setRequests(data);
        }
      })
      .catch((exception) => {
        if (!controller.signal.aborted) {
          setError(
            exception instanceof Error
              ? exception.message
              : "Unable to load applications."
          );
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [refresh]);

  const selected = requests.find(
    (request) => request.id === selectedId
  );

  const statistics = [
    {
      label: "Total applications",
      value: requests.length,
      icon: GraduationCap,
    },
    {
      label: "Pending review",
      value: requests.filter(
        (item) => item.status === "PENDING"
      ).length,
      icon: Clock,
    },
    {
      label: "Verified students",
      value: requests.filter(
        (item) => item.status === "VERIFIED"
      ).length,
      icon: BadgeCheck,
    },
    {
      label: "Rejected",
      value: requests.filter(
        (item) => item.status === "REJECTED"
      ).length,
      icon: XCircle,
    },
  ];

  const query = search.trim().toLowerCase();

  const filteredRequests = requests.filter(
    (request) =>
      (!customerId || request.customerId === customerId) &&
      [
        request.customerName,
        request.email,
        request.studentNumber,
        request.id,
      ].some((value) =>
        (value ?? "").toLowerCase().includes(query)
      ) &&
      (status === "all" || request.status === status)
  );

  async function review(
    decision: "VERIFIED" | "REJECTED"
  ) {
    if (
      !selected ||
      (selected.status !== "PENDING" && !(decision === "REJECTED" && selected.status === "VERIFIED")) ||
      saving
    ) {
      return;
    }

    if (decision === "REJECTED" && !remarks.trim()) {
      setError("Please provide a rejection reason.");
      return;
    }

    const confirmed = window.confirm(
      decision === "VERIFIED"
        ? "Approve this student application?"
        : selected.status === "VERIFIED" ? "Revoke this student verification?" : "Reject this student application?"
    );

    if (!confirmed) return;

    setSaving(true);
    setError("");
    setNotice("");

    try {
      const updated = await verificationService.review(
        selected.id,
        decision,
        remarks.trim(),
        selected.status === "VERIFIED"
      );

      setRequests((current) =>
        current.map((item) =>
          item.id === updated.id ? updated : item
        )
      );

      setNotice(
        decision === "VERIFIED"
          ? "Student application approved."
          : selected.status === "VERIFIED" ? "Verification revoked." : "Student application rejected."
      );

      setSelectedId(null);
      setRemarks("");
    } catch (exception) {
      setError(
        exception instanceof Error
          ? exception.message
          : "Unable to review application."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">

      <header className="flex flex-wrap items-center justify-between gap-4">

        <div>
          <h1 className="text-2xl font-bold">
            Student verification
          </h1>

          <p className="mt-2 text-sm text-muted-foreground">
            Review UC student applications.
          </p>
        </div>

        <button
          type="button"
          disabled={loading || saving}
          onClick={() => reloadData()}
          className="flex items-center gap-2 rounded-lg border px-4 py-2 text-sm"
        >
          <RefreshCw className="size-4" />
          Refresh
        </button>

      </header>

      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">

        {statistics.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.label}
              className="rounded-xl border bg-background p-5"
            >
              <div className="flex items-center justify-between gap-2">

                <p className="text-xs text-muted-foreground">
                  {item.label}
                </p>

                <Icon className="size-5" />

              </div>

              <p className="mt-4 text-3xl font-bold">
                {loading ? "—" : item.value}
              </p>
            </div>
          );
        })}

      </div>

      {error && (
        <p
          role="alert"
          className="rounded-lg bg-red-50 p-4 text-sm text-red-700"
        >
          {error}
        </p>
      )}

      {notice && (
        <p
          role="status"
          className="rounded-lg bg-green-50 p-4 text-sm text-green-700"
        >
          {notice}
        </p>
      )}

      <section className="rounded-xl border bg-background">

        <div className="flex flex-wrap gap-3 border-b p-5">

          {customerId && <button className="text-sm underline" onClick={() => setParams({})}>Show all customers</button>}
          <input
            aria-label="Search applications"
            value={search}
            onChange={(event) =>
              setSearch(event.target.value)
            }
            placeholder="Search name, email or student ID"
            className="h-11 min-w-48 flex-1 rounded-lg border bg-background px-4 text-sm"
          />

          <select
            aria-label="Filter status"
            value={status}
            onChange={(event) =>
              setStatus(event.target.value)
            }
            className="h-11 rounded-lg border bg-background px-3 text-sm"
          >
            <option value="all">All statuses</option>
            <option value="PENDING">Pending</option>
            <option value="VERIFIED">Verified</option>
            <option value="REJECTED">Rejected</option>
          </select>

        </div>

        {loading ? (
          <p className="p-10 text-center text-sm">
            Loading student applications...
          </p>
        ) : filteredRequests.length === 0 ? (
          <div className="p-12 text-center">

            <GraduationCap className="mx-auto size-10 text-muted-foreground" />

            <h3 className="mt-4 font-semibold">
              No applications found
            </h3>

            <p className="mt-2 text-sm text-muted-foreground">
              {error
                ? "Please refresh and try again."
                : "Student applications will appear here."}
            </p>

          </div>
        ) : (
          <div className="overflow-x-auto">

            <table className="w-full min-w-[750px] text-left text-sm">

              <thead className="border-b bg-secondary/40">
                <tr>
                  {[
                    "Student",
                    "Student ID",
                    "Submitted",
                    "Status",
                    "Action",
                  ].map((heading) => (
                    <th
                      key={heading}
                      className="px-5 py-4"
                    >
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody className="divide-y">

                {filteredRequests.map((request) => (
                  <tr key={request.id}>

                    <td className="px-5 py-4">
                      <p className="font-medium">
                        {request.customerName}
                      </p>

                      <p className="text-xs text-muted-foreground">
                        {request.email} {request.contactNumber}
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      {request.studentNumber}
                    </td>

                    <td className="px-5 py-4">
                      {request.submittedAt
                        ? new Date(
                            request.submittedAt
                          ).toLocaleDateString("en-PH")
                        : "—"}
                    </td>

                    <td className="px-5 py-4">

                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium ${
                          request.status === "VERIFIED"
                            ? "bg-green-100 text-green-700"
                            : request.status === "REJECTED"
                              ? "bg-red-100 text-red-700"
                              : "bg-amber-100 text-amber-700"
                        }`}
                      >
                        {request.status}
                      </span>

                    </td>

                    <td className="px-5 py-4">

                      <button
                        type="button"
                        disabled={saving}
                        onClick={() => {
                          setSelectedId(request.id);
                          setRemarks(request.status === "VERIFIED" ? "" : request.remarks ?? "");
                          setError("");
                        }}
                        className="rounded-lg border px-3 py-2 text-xs"
                      >
                        {request.status === "PENDING"
                          ? "Review"
                          : "View"}
                      </button>

                    </td>

                  </tr>
                ))}

              </tbody>

            </table>

          </div>
        )}

      </section>

      {selected && (
        <section className="space-y-5 rounded-xl border bg-background p-6">

          <div className="flex items-center justify-between">

            <h2 className="text-lg font-semibold">
              Verification details
            </h2>

            <button
              type="button"
              disabled={saving}
              onClick={() => setSelectedId(null)}
              className="text-sm underline"
            >
              Close
            </button>

          </div>

          <div className="grid gap-4 text-sm md:grid-cols-2">

            <div>
              <p className="text-muted-foreground">
                Student name
              </p>
              <p className="font-medium">
                {selected.customerName}
              </p>
            </div>

            <div>
              <p className="text-muted-foreground">
                Email address
              </p>
              <p className="font-medium">
                {selected.email}
              </p>
            </div>

            <div>
              <p className="text-muted-foreground">
                Student ID number
              </p>
              <p className="font-medium">
                {selected.studentNumber}
              </p>
            </div>

            <div>
              <p className="text-muted-foreground">
                Status
              </p>
              <p className="font-medium">
                {selected.status}
              </p>
            </div>

          </div>

          <label className="block space-y-2">

            <span className="text-sm font-medium">
              Administrator remarks
            </span>

            <textarea
              value={remarks}
              maxLength={1000}
              disabled={
                saving || selected.status === "REJECTED"
              }
              onChange={(event) =>
                setRemarks(event.target.value)
              }
              placeholder="Enter remarks or rejection reason"
              className="min-h-28 w-full rounded-lg border bg-background p-3 text-sm"
            />

          </label>

          {selected.approvedAt && (
            <p className="text-sm text-muted-foreground">
              Approved by {selected.approvedBy || "administrator"} on {new Date(selected.approvedAt).toLocaleString()}
              {selected.approvalRemarks && " - " + selected.approvalRemarks}
            </p>
          )}
          {selected.reviewedAt && (
            <p className="text-sm text-muted-foreground">
              Reviewed by {selected.reviewedBy || "administrator"} on {new Date(selected.reviewedAt).toLocaleString()}
              {selected.remarks && " - " + selected.remarks}
            </p>
          )}
          {selected.status === "VERIFIED" && (
            <button type="button" disabled={saving || !remarks.trim()} onClick={() => review("REJECTED")}
              className="rounded-lg bg-red-700 px-5 py-3 text-sm font-medium text-white disabled:opacity-50">
              Revoke verification
            </button>
          )}
          {selected.status === "PENDING" && (
            <>
              <p className="text-sm text-muted-foreground">
                Confirm the student's ID against authorized
                school records before approving.
              </p>

              <div className="flex flex-wrap gap-3">

                <button
                  type="button"
                  disabled={saving}
                  onClick={() => review("VERIFIED")}
                  className="rounded-lg bg-green-700 px-5 py-3 text-sm font-medium text-white disabled:opacity-50"
                >
                  {saving ? "Processing..." : "Approve"}
                </button>

                <button
                  type="button"
                  disabled={saving}
                  onClick={() => review("REJECTED")}
                  className="rounded-lg bg-red-700 px-5 py-3 text-sm font-medium text-white disabled:opacity-50"
                >
                  Reject
                </button>

              </div>
            </>
          )}

        </section>
      )}

    </div>
  );
}