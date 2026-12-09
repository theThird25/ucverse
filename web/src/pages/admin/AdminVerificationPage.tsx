
import { useState } from "react";

import {
  Search,
  GraduationCap,
  Clock,
  BadgeCheck,
  XCircle,
  Eye,
  FileText,
  CheckCircle2,
} from "lucide-react";

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";

import AdminPageHeading from "@/components/admin/AdminPageHeading";

import { useVerification } from "@/hooks/useVerification";

import {
  reviewVerification,
  verificationLabels,
  type VerificationRequest,
  type VerificationStatus,
} from "@/data/verification";

import { formatOrderDate } from "@/data/orders";

function StatusBadge({
  status,
}: {
  status: VerificationStatus;
}) {
  const styles = {
    UNVERIFIED:
      "bg-neutral-100 text-neutral-600 border-neutral-200",
    PENDING:
      "bg-amber-50 text-amber-700 border-amber-200",
    VERIFIED:
      "bg-green-50 text-green-700 border-green-200",
    REJECTED:
      "bg-red-50 text-red-700 border-red-200",
  };

  return (
    <span
      className={`inline-flex rounded-full border px-3 py-1 text-xs font-medium ${styles[status]}`}
    >
      {verificationLabels[status]}
    </span>
  );
}

function ReviewDetails({
  request,
}: {
  request: VerificationRequest;
}) {
  const [remarks, setRemarks] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [decision, setDecision] = useState<
    "VERIFIED" | "REJECTED" | null
  >(null);

  function handleReview() {
    if (!decision) return;

    setError("");
    setNotice("");

    try {
      reviewVerification(
        request.id,
        decision,
        remarks
      );

      setNotice(
        decision === "VERIFIED"
          ? "Demo application approved."
          : "Demo application rejected."
      );

      setDecision(null);
      setRemarks("");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to review application."
      );
    }
  }

  const fields = [
    {
      label: "Student name",
      value: request.customerName,
    },
    {
      label: "Email address",
      value: request.email,
    },
    {
      label: "Demo student number",
      value: request.studentNumber,
    },
    {
      label: "Programme",
      value: request.programme,
    },
    {
      label: "Campus",
      value: request.campus,
    },
    {
      label: "Submitted",
      value: formatOrderDate(request.submittedAt),
    },
  ];

  return (
    <div className="space-y-6">

      <section className="rounded-xl border bg-secondary/40 p-5">

        <GraduationCap className="mb-4 size-8" />

        <p className="text-xs text-muted-foreground">
          Application reference
        </p>

        <h2 className="mt-2 text-2xl font-bold">
          {request.id}
        </h2>

        <div className="mt-4">
          <StatusBadge status={request.status} />
        </div>

      </section>

      <section className="space-y-5 rounded-xl border p-5">

        <h3 className="text-sm font-semibold">
          Student information
        </h3>

        {fields.map((field) => (
          <div key={field.label}>

            <p className="text-xs text-muted-foreground">
              {field.label}
            </p>

            <p className="mt-1 break-words text-sm font-medium">
              {field.value}
            </p>

          </div>
        ))}

      </section>

      <section className="rounded-xl border p-5">

        <div className="mb-4 flex items-center gap-2">
          <FileText className="size-4" />
          <h3 className="text-sm font-semibold">
            Supporting documents
          </h3>
        </div>

        <div className="rounded-lg border border-dashed p-6 text-center">

          <FileText className="mx-auto size-8 text-muted-foreground" />

          <p className="mt-3 text-sm font-medium">
            Demo document placeholder
          </p>

          <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
            Secure document upload and review will
            be available after backend integration.
          </p>

        </div>

      </section>

      {request.status === "PENDING" ? (
        <section className="space-y-4 rounded-xl border p-5">

          <h3 className="text-sm font-semibold">
            Review application
          </h3>

          <p className="text-xs leading-relaxed text-muted-foreground">
            These actions update the demonstration
            record only. They do not grant real
            student privileges.
          </p>

          <div className="grid grid-cols-2 gap-3">

            <button
              type="button"
              onClick={() => {
                setDecision("VERIFIED");
                setError("");
              }}
              className={`flex items-center justify-center gap-2 rounded-lg border p-3 text-sm font-medium ${
                decision === "VERIFIED"
                  ? "border-green-600 bg-green-50 text-green-700"
                  : "hover:bg-secondary"
              }`}
            >
              <BadgeCheck className="size-4" />
              Approve
            </button>

            <button
              type="button"
              onClick={() => {
                setDecision("REJECTED");
                setError("");
              }}
              className={`flex items-center justify-center gap-2 rounded-lg border p-3 text-sm font-medium ${
                decision === "REJECTED"
                  ? "border-red-600 bg-red-50 text-red-700"
                  : "hover:bg-secondary"
              }`}
            >
              <XCircle className="size-4" />
              Reject
            </button>

          </div>

          <label className="block">

            <span className="mb-2 block text-xs font-medium">
              {decision === "REJECTED"
                ? "Rejection reason (required)"
                : "Review remarks (optional)"}
            </span>

            <textarea
              value={remarks}
              onChange={(event) =>
                setRemarks(event.target.value)
              }
              rows={4}
              maxLength={500}
              placeholder="Enter review remarks..."
              className="w-full rounded-lg border bg-background p-3 text-sm"
            />

          </label>

          <button
            type="button"
            disabled={
              !decision ||
              (
                decision === "REJECTED" &&
                !remarks.trim()
              )
            }
            onClick={handleReview}
            className="h-11 w-full rounded-lg bg-foreground text-sm font-medium text-background disabled:opacity-40"
          >
            Confirm demo decision
          </button>

        </section>
      ) : (
        <section className="space-y-3 rounded-xl border p-5">

          <h3 className="text-sm font-semibold">
            Review result
          </h3>

          <StatusBadge status={request.status} />

          {request.reviewedAt && (
            <p className="text-xs text-muted-foreground">
              Reviewed {formatOrderDate(request.reviewedAt)}
            </p>
          )}

          <p className="text-sm leading-relaxed">
            {request.remarks || "No remarks provided."}
          </p>

        </section>
      )}

      {error && (
        <p
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          {error}
        </p>
      )}

      {notice && (
        <div
          role="status"
          className="flex items-center gap-3 rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700"
        >
          <CheckCircle2 className="size-5 shrink-0" />
          {notice}
        </div>
      )}

    </div>
  );
}

export default function AdminVerificationPage() {
  const requests = useVerification();

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");

  const [selectedId, setSelectedId] =
    useState<string | null>(null);

  const selectedRequest = requests.find(
    (request) => request.id === selectedId
  );

  const statistics = [
    {
      label: "Total applications",
      value: requests.length,
      icon: GraduationCap,
      color: "bg-secondary",
    },
    {
      label: "Pending review",
      value: requests.filter(
        (item) => item.status === "PENDING"
      ).length,
      icon: Clock,
      color: "bg-amber-50 text-amber-700",
    },
    {
      label: "Verified students",
      value: requests.filter(
        (item) => item.status === "VERIFIED"
      ).length,
      icon: BadgeCheck,
      color: "bg-green-50 text-green-700",
    },
    {
      label: "Rejected",
      value: requests.filter(
        (item) => item.status === "REJECTED"
      ).length,
      icon: XCircle,
      color: "bg-red-50 text-red-700",
    },
  ];

  const query = search.trim().toLowerCase();

  const filteredRequests = requests.filter(
    (request) =>
      (
        request.customerName.toLowerCase().includes(query) ||
        request.email.toLowerCase().includes(query) ||
        request.studentNumber.toLowerCase().includes(query) ||
        request.id.toLowerCase().includes(query)
      ) &&
      (
        status === "all" ||
        request.status === status
      )
  );

  return (
    <div className="space-y-6">

      <AdminPageHeading
        title="Student verification"
        description="Review student applications and manage verification requests."
      />

      <div className="rounded-lg border bg-background p-4 text-xs text-muted-foreground">
        Frontend demonstration — all applications
        contain fictional student information.
      </div>

      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">

        {statistics.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.label}
              className="rounded-xl border bg-background p-5"
            >

              <div className="flex items-center justify-between gap-2">

                <p className="text-xs font-medium text-muted-foreground">
                  {item.label}
                </p>

                <div
                  className={`flex size-9 shrink-0 items-center justify-center rounded-lg ${item.color}`}
                >
                  <Icon className="size-4" />
                </div>

              </div>

              <p className="mt-4 text-3xl font-bold">
                {item.value}
              </p>

            </div>
          );
        })}

      </div>

      <section className="rounded-xl border bg-background">

        <div className="flex flex-wrap gap-3 border-b p-5">

          <div className="relative min-w-48 flex-1">

            <Search className="absolute left-3 top-3.5 size-4 text-muted-foreground" />

            <input
              aria-label="Search applications"
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
              placeholder="Search name, email or reference..."
              className="h-11 w-full rounded-lg border bg-background pl-10 pr-3 text-sm"
            />

          </div>

          <select
            aria-label="Verification status"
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

          <button
            type="button"
            onClick={() => {
              setSearch("");
              setStatus("all");
            }}
            className="px-2 text-xs font-medium text-muted-foreground"
          >
            Clear filters
          </button>

        </div>

        {filteredRequests.length > 0 ? (
          <div className="overflow-x-auto">

            <table className="w-full min-w-[900px] text-left text-sm">

              <thead className="border-b bg-secondary/40">

                <tr>
                  {[
                    "Reference",
                    "Student",
                    "Programme",
                    "Submitted",
                    "Status",
                    "Action",
                  ].map((heading) => (
                    <th
                      key={heading}
                      scope="col"
                      className="px-5 py-4 text-xs font-medium text-muted-foreground"
                    >
                      {heading}
                    </th>
                  ))}
                </tr>

              </thead>

              <tbody className="divide-y">

                {filteredRequests.map((request) => (
                  <tr
                    key={request.id}
                    className="hover:bg-secondary/20"
                  >

                    <td className="px-5 py-4 font-semibold">
                      {request.id}
                    </td>

                    <td className="px-5 py-4">

                      <p className="font-medium">
                        {request.customerName}
                      </p>

                      <p className="mt-1 text-xs text-muted-foreground">
                        {request.email}
                      </p>

                    </td>

                    <td className="px-5 py-4 text-xs">
                      {request.programme}
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 text-xs">
                      {formatOrderDate(request.submittedAt)}
                    </td>

                    <td className="px-5 py-4">
                      <StatusBadge status={request.status} />
                    </td>

                    <td className="px-5 py-4">

                      <button
                        type="button"
                        onClick={() =>
                          setSelectedId(request.id)
                        }
                        className="inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium hover:bg-secondary"
                      >
                        <Eye className="size-4" />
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
        ) : (
          <div className="p-16 text-center">

            <GraduationCap className="mx-auto size-10 text-muted-foreground" />

            <h3 className="mt-4 font-semibold">
              No applications found
            </h3>

            <p className="mt-2 text-sm text-muted-foreground">
              Try changing your search or filters.
            </p>

          </div>
        )}

        <div className="border-t p-5 text-xs text-muted-foreground">
          Showing {filteredRequests.length} of{" "}
          {requests.length} applications
        </div>

      </section>

      <Sheet
        open={Boolean(selectedRequest)}
        onOpenChange={(open) => {
          if (!open) setSelectedId(null);
        }}
      >

        <SheetContent
          side="right"
          className="w-full overflow-y-auto p-6 sm:max-w-[620px]"
        >

          <SheetHeader className="mb-6">
            <SheetTitle>Verification details</SheetTitle>
          </SheetHeader>

          {selectedRequest && (
            <ReviewDetails
              key={selectedRequest.id}
              request={selectedRequest}
            />
          )}

        </SheetContent>

      </Sheet>

    </div>
  );
}
