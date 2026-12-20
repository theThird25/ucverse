import ProductImage from "@/components/ui/product-image";
import {
  useEffect,
  useMemo,
  useState,
} from "react";

import { Link } from "react-router-dom";

import {
  BadgeCheck,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  CircleAlert,
  Eye,
  GraduationCap,
  LoaderCircle,
  Mail,
  MapPin,
  Phone,
  RefreshCw,
  Search,
  ShoppingBag,
  UserRound,
  Users,
  Wallet,
} from "lucide-react";

import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";

import AdminPageHeading from "@/components/admin/AdminPageHeading";

import {
  adminCustomerService,
  formatCustomerCurrency,
  formatCustomerDate,
  getCustomerName,
} from "@/services/admin-customer.service";

import { orderService } from "@/services/order.service";

import { formatOrderStatus } from "@/lib/order-lifecycle";

import type {
  AdminCustomer,
} from "@/types/admin-customer.types";

import type {
  ServerOrder,
} from "@/types/server-order.types";

const PAGE_SIZE = 10;

function VerificationBadge({
  status,
}: {
  status: string;
}) {

  const styles: Record<string, string> = {

    VERIFIED:
      "bg-green-100 text-green-700",

    PENDING:
      "bg-amber-100 text-amber-700",

    REJECTED:
      "bg-red-100 text-red-700",

    NOT_REQUESTED:
      "bg-secondary text-muted-foreground",

    UNVERIFIED:
      "bg-secondary text-muted-foreground",

  };

  const labels: Record<string, string> = {

    VERIFIED: "Verified",

    PENDING: "Pending",

    REJECTED: "Rejected",

    NOT_REQUESTED: "Not requested",

    UNVERIFIED: "Unverified",

  };

  return (

    <span
      className={`inline-flex whitespace-nowrap rounded-full px-3 py-1 text-xs font-medium ${
        styles[status] || "bg-secondary"
      }`}
    >

      {labels[status] || status}

    </span>

  );

}

function CustomerAvatar({
  customer,
  large = false,
}: {
  customer: AdminCustomer;
  large?: boolean;
}) {

  const initials = getCustomerName(customer)
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) =>
      part.charAt(0).toUpperCase()
    )
    .join("");

  return (

    <div
      className={`flex shrink-0 items-center justify-center rounded-full bg-secondary font-bold ${
        large
          ? "size-16 text-xl"
          : "size-10 text-sm"
      }`}
    >

      {initials || "UC"}

    </div>

  );

}

function CustomerDetails({
  customer,
  orders,
}: {
  customer: AdminCustomer;
  orders: ServerOrder[];
}) {

  const customerOrders = orders

    .filter(
      (order) =>
        order.customerId === customer.id
    )

    .sort(
      (a, b) =>
        (Date.parse(b.createdAt) || 0) -
        (Date.parse(a.createdAt) || 0)
    );

  const completedOrders =
    customerOrders.filter(
      (order) =>
        order.status === "COMPLETED"
    );

  const totalSpent =
    completedOrders.reduce(
      (total, order) =>
        total + order.totalCentavos,
      0
    );

  const location = customer.location;

  const address = [

    location?.streetAddress,

    location?.barangayName,

    location?.cityName,

    location?.provinceName,

    location?.regionName,

    location?.zipCode,

    location?.country,

  ]
    .filter(Boolean)
    .join(", ");

  return (

    <div className="space-y-6 p-5 sm:p-6">

      {/* Customer profile */}

      <section className="rounded-xl border bg-background p-5">

        <div className="flex items-center gap-4">

          <CustomerAvatar
            customer={customer}
            large
          />

          <div className="min-w-0">

            <h2 className="break-words text-xl font-bold">

              {getCustomerName(customer)}

            </h2>

            <p className="mt-1 break-all text-xs text-muted-foreground">

              {customer.email || "No email"}

            </p>

            <div className="mt-3">

              <VerificationBadge
                status={
                  customer.verificationStatus
                }
              />

            </div>

          </div>

        </div>

        <div className="mt-6 grid grid-cols-2 gap-4 border-t pt-5">

          <div>

            <p className="text-xs text-muted-foreground">

              Account type

            </p>

            <p className="mt-1 text-sm font-semibold">

              {customer.customerType ===
                "UC_STUDENT"
                ? "UC student"
                : "Non-UC customer"}

            </p>

          </div>

          <div>

            <p className="text-xs text-muted-foreground">

              Email verification

            </p>

            <p className="mt-1 text-sm font-semibold">

              {customer.emailVerified === true

                ? "Verified"

                : customer.emailVerified === false

                  ? "Not verified"

                  : "Not available"}

            </p>

          </div>

        </div>

      </section>

      {/* Purchase statistics */}

      <section className="grid grid-cols-2 gap-3">

        <div className="rounded-xl border bg-background p-4">

          <ShoppingBag className="size-5 text-muted-foreground" />

          <p className="mt-3 text-2xl font-bold">

            {customerOrders.length}

          </p>

          <p className="mt-1 text-xs text-muted-foreground">

            Total orders

          </p>

        </div>

        <div className="rounded-xl border bg-background p-4">

          <BadgeCheck className="size-5 text-muted-foreground" />

          <p className="mt-3 text-2xl font-bold">

            {completedOrders.length}

          </p>

          <p className="mt-1 text-xs text-muted-foreground">

            Completed orders

          </p>

        </div>

        <div className="col-span-2 rounded-xl border bg-background p-4">

          <Wallet className="size-5 text-muted-foreground" />

          <p className="mt-3 text-2xl font-bold">

            {formatCustomerCurrency(totalSpent)}

          </p>

          <p className="mt-1 text-xs text-muted-foreground">

            Total spent on completed orders

          </p>

        </div>

      </section>

      {/* Contact information */}

      <section className="rounded-xl border bg-background p-5">

        <h3 className="mb-5 font-bold">

          Customer information

        </h3>

        <div className="space-y-5">

          <div className="flex items-start gap-3">

            <UserRound className="mt-1 size-4 shrink-0 text-muted-foreground" />

            <div>

              <p className="text-xs text-muted-foreground">

                Username

              </p>

              <p className="mt-1 break-all text-sm font-medium">

                {customer.username ||
                  "Not available"}

              </p>

            </div>

          </div>

          <div className="flex items-start gap-3">

            <Mail className="mt-1 size-4 shrink-0 text-muted-foreground" />

            <div>

              <p className="text-xs text-muted-foreground">

                Email address

              </p>

              <p className="mt-1 break-all text-sm font-medium">

                {customer.email ||
                  "Not available"}

              </p>

            </div>

          </div>

          <div className="flex items-start gap-3">

            <Phone className="mt-1 size-4 shrink-0 text-muted-foreground" />

            <div>

              <p className="text-xs text-muted-foreground">

                Contact number

              </p>

              <p className="mt-1 text-sm font-medium">

                {customer.contactNumber ||
                  "Not available"}

              </p>

            </div>

          </div>

          <div className="flex items-start gap-3">

            <MapPin className="mt-1 size-4 shrink-0 text-muted-foreground" />

            <div>

              <p className="text-xs text-muted-foreground">

                Registered address

              </p>

              <p className="mt-1 text-sm font-medium leading-relaxed">

                {address || "Not available"}

              </p>

            </div>

          </div>

          <div className="flex items-start gap-3">

            <CalendarDays className="mt-1 size-4 shrink-0 text-muted-foreground" />

            <div>

              <p className="text-xs text-muted-foreground">

                Member since

              </p>

              <p className="mt-1 text-sm font-medium">

                {formatCustomerDate(
                  customer.createdAt
                )}

              </p>

            </div>

          </div>

        </div>

      </section>

      {/* Verification */}

      <section className="rounded-xl border bg-background p-5">

        <h3 className="font-bold">

          Student verification

        </h3>

        <p className="mt-2 text-xs leading-relaxed text-muted-foreground">

          Only verified UC students are eligible
          for merchandise delivery. Verification
          requests must be reviewed through the
          administrator verification page.

        </p>

        <Link
          to={"/admin/verification?customer=" + encodeURIComponent(customer.id)}
          className="mt-4 inline-flex items-center gap-2 rounded-lg border px-4 py-3 text-xs font-semibold hover:bg-secondary"
        >

          <GraduationCap className="size-4" />

          Manage student verification

        </Link>

      </section>

      {/* Purchase history */}

      <section className="overflow-hidden rounded-xl border bg-background">

        <div className="border-b p-5">

          <h3 className="font-bold">

            Purchase history

          </h3>

          <p className="mt-1 text-xs text-muted-foreground">

            {customerOrders.length} recorded orders

          </p>

        </div>

        {customerOrders.length === 0 ? (

          <div className="p-10 text-center">

            <ShoppingBag className="mx-auto mb-3 size-9 text-muted-foreground" />

            <p className="text-sm font-semibold">

              No purchases yet

            </p>

          </div>

        ) : (

          <div className="divide-y">

            {customerOrders.map((order) => (

              <div
                key={order.id}
                className="space-y-4 p-5"
              >

                <div className="flex flex-wrap items-start justify-between gap-3">

                  <div>

                    <p className="break-all text-sm font-bold">

                      {order.reference}

                    </p>

                    <p className="mt-1 text-xs text-muted-foreground">

                      {formatCustomerDate(
                        order.createdAt
                      )}

                    </p>

                  </div>

                  <span className="rounded-full bg-secondary px-3 py-1 text-xs font-medium">

                    {formatOrderStatus(
                      order.status
                    )}

                  </span>

                </div>

                {order.items.map((item, index) => (

                  <div
                    key={`${item.productId}-${item.size}-${index}`}
                    className="flex items-center gap-3"
                  >

                    <ProductImage
                        productId={item.productId}
                        src={item.image}
                        alt={item.productName}
                        className="size-14 rounded-lg bg-secondary object-contain"
                      />

                    <div className="min-w-0 flex-1">

                      <p className="text-sm font-medium">

                        {item.productName}

                      </p>

                      <p className="mt-1 text-xs text-muted-foreground">

                        {item.size} · Qty {item.quantity}

                      </p>

                    </div>

                    <p className="shrink-0 text-xs font-semibold">

                      {formatCustomerCurrency(
                        item.lineTotalCentavos
                      )}

                    </p>

                  </div>

                ))}

                <div className="flex items-center justify-between gap-3 border-t pt-3">

                  <span className="text-xs text-muted-foreground">

                    {order.paymentStatus}

                  </span>

                  <span className="text-sm font-bold">

                    {formatCustomerCurrency(
                      order.totalCentavos
                    )}

                  </span>

                </div>

              </div>

            ))}

          </div>

        )}

      </section>

    </div>

  );

}

export default function AdminCustomersPage() {

  const [customers, setCustomers] =
    useState<AdminCustomer[]>([]);

  const [orders, setOrders] =
    useState<ServerOrder[]>([]);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const [search, setSearch] =
    useState("");

  const [type, setType] =
    useState("all");

  const [verification, setVerification] =
    useState("all");

  const [selectedId, setSelectedId] =
    useState<string | null>(null);

  function reloadData() {
    setLoading(true);
    setError("");
    setRevision(previous => previous + 1);
  }

  const [revision, setRevision] =
    useState(0);

  const [page, setPage] =
    useState(1);

  useEffect(() => {

    let active = true;

    const controller =
      new AbortController();


    Promise.all([

      adminCustomerService.getCustomers(
        controller.signal
      ),

      orderService.getAdminOrders(),

    ])

      .then(([customerData, orderData]) => {

        if (!active) return;

        setCustomers(customerData);

        setOrders(orderData);

      })

      .catch((err) => {

        if (!active) return;

        setError(
          err instanceof Error
            ? err.message
            : "Unable to load customer records."
        );

      })

      .finally(() => {

        if (active) {

          setLoading(false);

        }

      });

    return () => {

      active = false;

      controller.abort();

    };

  }, [revision]);

  const selectedCustomer = customers.find(
    (customer) =>
      customer.id === selectedId
  );

  const statistics = [

    {
      label: "Loaded customers",
      value: customers.length,
      icon: Users,
    },

    {
      label: "UC students",
      value: customers.filter(
        (customer) =>
          customer.customerType ===
          "UC_STUDENT"
      ).length,
      icon: GraduationCap,
    },

    {
      label: "Non-UC customers",
      value: customers.filter(
        (customer) =>
          customer.customerType ===
          "NON_UC"
      ).length,
      icon: UserRound,
    },

    {
      label: "Verified students",
      value: customers.filter(
        (customer) =>
          customer.customerType ===
            "UC_STUDENT" &&
          customer.verificationStatus ===
            "VERIFIED"
      ).length,
      icon: BadgeCheck,
    },

  ];

  const filteredCustomers = useMemo(() => {

    const query =
      search.trim().toLowerCase();

    return customers.filter((customer) => {

      const searchable = [

        getCustomerName(customer),

        customer.email,

        customer.username,
        customer.studentNumber,

      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      const matchesSearch =
        searchable.includes(query);

      const matchesType =
        type === "all" ||
        customer.customerType === type;

      const matchesVerification =
        verification === "all" ||

        customer.verificationStatus ===
          verification ||

        (
          verification === "NOT_REQUESTED" &&
          customer.verificationStatus ===
            "UNVERIFIED"
        );

      return (

        matchesSearch &&

        matchesType &&

        matchesVerification

      );

    });

  }, [
    customers,
    search,
    type,
    verification,
  ]);

  const purchaseStatistics = useMemo(() => {

    const result = new Map<
      string,
      {
        count: number;
        spent: number;
      }
    >();

    for (const order of orders) {

      const current = result.get(
        order.customerId
      ) || {
        count: 0,
        spent: 0,
      };

      current.count++;

      if (order.status === "COMPLETED") {

        current.spent +=
          order.totalCentavos;

      }

      result.set(
        order.customerId,
        current
      );

    }

    return result;

  }, [orders]);

  const totalPages = Math.max(

    1,

    Math.ceil(
      filteredCustomers.length / PAGE_SIZE
    )

  );

  const currentPage =
    Math.min(page, totalPages);

  const visibleCustomers =
    filteredCustomers.slice(

      (currentPage - 1) * PAGE_SIZE,

      currentPage * PAGE_SIZE

    );

  function refresh() {

    reloadData();

  }

  function clearFilters() {

    setSearch("");

    setType("all");

    setVerification("all");

    setPage(1);

  }

  return (

    <div className="space-y-6">

      <AdminPageHeading
        title="Customers"
        description="Manage customer information, student verification status and merchandise purchase history."
        action={

          <button
            type="button"
            disabled={loading}
            onClick={refresh}
            className="flex items-center gap-2 rounded-lg border bg-background px-4 py-3 text-xs font-semibold disabled:opacity-50"
          >

            <RefreshCw
              className={`size-4 ${
                loading
                  ? "animate-spin"
                  : ""
              }`}
            />

            Refresh customers

          </button>

        }
      />

      {error && (

        <div
          role="alert"
          className="flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >

          <CircleAlert className="size-5 shrink-0" />

          <div className="flex-1">

            <p className="font-semibold">

              Unable to load customers

            </p>

            <p className="mt-1">

              {error}

            </p>

          </div>

          <button
            type="button"
            onClick={refresh}
            className="text-xs font-semibold underline"
          >

            Retry

          </button>

        </div>

      )}

      {loading && customers.length === 0 ? (

        <div className="flex min-h-72 flex-col items-center justify-center rounded-xl border bg-background">

          <LoaderCircle className="size-9 animate-spin" />

          <p className="mt-4 text-sm text-muted-foreground">

            Loading customer records...

          </p>

        </div>

      ) : error && customers.length === 0 ? null : (

        <>

          {/* Statistics */}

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

                    <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-secondary">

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

          {customers.length === 100 && (

            <p className="rounded-lg border bg-background p-4 text-xs text-muted-foreground">

              Showing the latest 100 customer
              profiles. Search and filters apply
              to these loaded records.

            </p>

          )}

          {/* Customer directory */}

          <section className="overflow-hidden rounded-xl border bg-background">

            <div className="flex flex-wrap gap-3 border-b p-5">

              <div className="relative min-w-48 flex-1">

                <Search className="absolute left-3 top-3.5 size-4 text-muted-foreground" />

                <input
                  aria-label="Search customers"
                  value={search}
                  onChange={(event) => {

                    setSearch(
                      event.target.value
                    );

                    setPage(1);

                  }}
                  placeholder="Search name, email or student ID..."
                  className="h-11 w-full rounded-lg border bg-background pl-10 pr-3 text-sm"
                />

              </div>

              <select
                aria-label="Customer type"
                value={type}
                onChange={(event) => {

                  setType(event.target.value);

                  setPage(1);

                }}
                className="h-11 rounded-lg border bg-background px-3 text-sm"
              >

                <option value="all">

                  All customer types

                </option>

                <option value="UC_STUDENT">

                  UC students

                </option>

                <option value="NON_UC">

                  Non-UC customers

                </option>

              </select>

              <select
                aria-label="Verification status"
                value={verification}
                onChange={(event) => {

                  setVerification(
                    event.target.value
                  );

                  setPage(1);

                }}
                className="h-11 rounded-lg border bg-background px-3 text-sm"
              >

                <option value="all">

                  All verification statuses

                </option>

                <option value="VERIFIED">

                  Verified

                </option>

                <option value="PENDING">

                  Pending

                </option>

                <option value="NOT_REQUESTED">

                  Not requested / Unverified

                </option>

                <option value="REJECTED">

                  Rejected

                </option>

              </select>

              <button
                type="button"
                onClick={clearFilters}
                className="px-2 text-xs font-semibold text-muted-foreground hover:text-foreground"
              >

                Clear filters

              </button>

            </div>

            {visibleCustomers.length === 0 ? (

              <div className="flex min-h-72 flex-col items-center justify-center p-6 text-center">

                <Users className="mb-4 size-12 text-muted-foreground" />

                <h3 className="font-bold">

                  No customers found

                </h3>

                <p className="mt-2 text-sm text-muted-foreground">

                  {customers.length === 0

                    ? "Registered customer profiles will appear here."

                    : "Try changing your search or filters."}

                </p>

              </div>

            ) : (

              <div className="overflow-x-auto">

                <table className="w-full min-w-[1000px] text-left text-sm">

                  <thead className="border-b bg-secondary/40">

                    <tr>

                      {[

                        "Customer",

                        "Account type",

                        "Verification",

                        "Orders",

                        "Total spent",

                        "Joined",

                        "Action",

                      ].map((heading) => (

                        <th
                          key={heading}
                          scope="col"
                          className="px-5 py-4 text-xs font-semibold text-muted-foreground"
                        >

                          {heading}

                        </th>

                      ))}

                    </tr>

                  </thead>

                  <tbody className="divide-y">

                    {visibleCustomers.map(
                      (customer) => {

                        const purchases =
                          purchaseStatistics.get(
                            customer.id
                          );

                        return (

                          <tr
                            key={customer.id}
                            className="hover:bg-secondary/20"
                          >

                            <td className="px-5 py-4">

                              <div className="flex items-center gap-3">

                                <CustomerAvatar
                                  customer={customer}
                                />

                                <div>

                                  <p className="whitespace-nowrap font-semibold">

                                    {getCustomerName(
                                      customer
                                    )}

                                  </p>

                                  <p className="mt-1 text-xs text-muted-foreground">

                                    {customer.email ||
                                      "No email"}

                                  </p>

                                </div>

                              </div>

                            </td>

                            <td className="whitespace-nowrap px-5 py-4 text-xs">

                              {customer.customerType ===
                                "UC_STUDENT"

                                ? "UC student"

                                : "Non-UC customer"}

                            </td>

                            <td className="px-5 py-4">

                              <VerificationBadge
                                status={
                                  customer.verificationStatus
                                }
                              />

                            </td>

                            <td className="px-5 py-4 font-medium">

                              {purchases?.count ?? 0}

                            </td>

                            <td className="whitespace-nowrap px-5 py-4 font-medium">

                              {formatCustomerCurrency(
                                purchases?.spent ?? 0
                              )}

                            </td>

                            <td className="whitespace-nowrap px-5 py-4 text-xs text-muted-foreground">

                              {formatCustomerDate(
                                customer.createdAt
                              )}

                            </td>

                            <td className="px-5 py-4">

                              <button
                                type="button"
                                onClick={() =>
                                  setSelectedId(
                                    customer.id
                                  )
                                }
                                className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg border px-3 py-2 text-xs font-medium hover:bg-secondary"
                              >

                                <Eye className="size-4" />

                                View profile

                              </button>

                            </td>

                          </tr>

                        );

                      }
                    )}

                  </tbody>

                </table>

              </div>

            )}

            {/* Pagination */}

            <div className="flex flex-wrap items-center justify-between gap-3 border-t p-5">

              <p className="text-xs text-muted-foreground">

                {filteredCustomers.length} customers found

              </p>

              <div className="flex items-center gap-3">

                <button
                  type="button"
                  aria-label="Previous page"
                  disabled={currentPage <= 1}
                  onClick={() =>
                    setPage(currentPage - 1)
                  }
                  className="rounded-lg border p-2 disabled:opacity-40"
                >

                  <ChevronLeft className="size-4" />

                </button>

                <span className="text-xs font-medium">

                  Page {currentPage} of {totalPages}

                </span>

                <button
                  type="button"
                  aria-label="Next page"
                  disabled={currentPage >= totalPages}
                  onClick={() =>
                    setPage(currentPage + 1)
                  }
                  className="rounded-lg border p-2 disabled:opacity-40"
                >

                  <ChevronRight className="size-4" />

                </button>

              </div>

            </div>

          </section>

        </>

      )}

      {/* Customer profile drawer */}

      <Sheet
        open={Boolean(selectedCustomer)}
        onOpenChange={(open) => {

          if (!open) {

            setSelectedId(null);

          }

        }}
      >

        <SheetContent
          side="right"
          className="w-full overflow-y-auto sm:max-w-2xl"
        >

          <SheetHeader className="border-b p-6">

            <SheetTitle>

              Customer profile

            </SheetTitle>

            <SheetDescription>

              Registered account information
              and merchandise purchase history.

            </SheetDescription>

          </SheetHeader>

          {selectedCustomer && (

            <CustomerDetails
              customer={selectedCustomer}
              orders={orders}
            />

          )}

        </SheetContent>

      </Sheet>

    </div>

  );

}