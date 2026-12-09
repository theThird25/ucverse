
import { useMemo, useState } from "react";

import { useVerification } from "@/hooks/useVerification";

import {
  getCustomerVerificationStatus,
} from "@/data/verification";

import {
  Users,
  GraduationCap,
  UserRound,
  BadgeCheck,
  Search,
  Eye,
  ShoppingBag,
  Mail,
  CalendarDays,
  Wallet,
  ArrowLeft,
} from "lucide-react";

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";

import AdminPageHeading from "@/components/admin/AdminPageHeading";

import OrderStatus from "@/components/admin/orders/OrderStatus";

import OrderDetails from "@/components/admin/orders/OrderDetails";

import {
  customers as initialCustomers,
  formatOrderDate,
} from "@/data/orders";

import { formatPrice } from "@/data/product";

import { useOrders } from "@/hooks/useOrders";

import type { Customer } from "@/types/order.types";

function VerificationBadge({
  status,
}: {
  status: Customer["verificationStatus"];
}) {
  const styles = {
    VERIFIED:
      "border-green-200 bg-green-50 text-green-700",

    PENDING:
      "border-amber-200 bg-amber-50 text-amber-700",

    UNVERIFIED:
      "border-neutral-200 bg-neutral-100 text-neutral-600",

    REJECTED:
      "border-red-200 bg-red-50 text-red-700",
  };

  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-full border px-3 py-1 text-[11px] font-medium capitalize ${styles[status]}`}
    >
      {status.toLowerCase()}
    </span>
  );
}

function CustomerAvatar({
  name,
  large = false,
}: {
  name: string;
  large?: boolean;
}) {
  const initials = name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");

  return (
    <div
      className={`flex shrink-0 items-center justify-center rounded-full bg-secondary font-semibold ${
        large
          ? "size-16 text-xl"
          : "size-11 text-sm"
      }`}
    >
      {initials}
    </div>
  );
}

export default function AdminCustomersPage() {
  const orders = useOrders();
  const verificationRequests = useVerification();

  const customers = useMemo(
    () =>
      initialCustomers.map((customer) => ({
        ...customer,
        verificationStatus:
          verificationRequests.find(
            (request) =>
              request.customerId === customer.id
          )?.status ||
          getCustomerVerificationStatus(customer.id),
      })),
    [verificationRequests]
  );

  const [search, setSearch] = useState("");
  const [type, setType] = useState("all");

  const [verification, setVerification] =
    useState("all");

  const [selectedId, setSelectedId] =
    useState<string | null>(null);

  const [selectedOrderId, setSelectedOrderId] =
    useState<string | null>(null);

  const selectedCustomer = customers.find(
    (customer) => customer.id === selectedId
  );

  const selectedOrder = orders.find(
    (order) =>
      order.id === selectedOrderId &&
      order.customerId === selectedId
  );

  const statistics = [
    {
      label: "Total customers",
      value: customers.length,
      icon: Users,
    },
    {
      label: "UC students",
      value: customers.filter(
        (customer) =>
          customer.customerType === "UC_STUDENT"
      ).length,
      icon: GraduationCap,
    },
    {
      label: "Non-UC customers",
      value: customers.filter(
        (customer) =>
          customer.customerType === "NON_UC"
      ).length,
      icon: UserRound,
    },
    {
      label: "Verified students",
      value: customers.filter(
        (customer) =>
          customer.customerType === "UC_STUDENT" &&
          customer.verificationStatus === "VERIFIED"
      ).length,
      icon: BadgeCheck,
    },
  ];

  const filteredCustomers = useMemo(() => {
    const query = search.trim().toLowerCase();

    return customers.filter((customer) => {
      const matchesSearch =
        customer.name.toLowerCase().includes(query) ||
        customer.email.toLowerCase().includes(query);

      const matchesType =
        type === "all" ||
        customer.customerType === type;

      const matchesVerification =
        verification === "all" ||
        customer.verificationStatus === verification;

      return (
        matchesSearch &&
        matchesType &&
        matchesVerification
      );
    });
}, [customers, search, type, verification]);

  const customerOrders = orders.filter(
    (order) => order.customerId === selectedId
  );

  const completedOrders = customerOrders.filter(
    (order) => order.status === "COMPLETED"
  );

  const totalSpent = completedOrders.reduce(
    (total, order) => total + order.total,
    0
  );

  function clearFilters() {
    setSearch("");
    setType("all");
    setVerification("all");
  }

  return (
    <div className="space-y-6">

      <AdminPageHeading
        title="Customers"
        description="View customer profiles, account information and purchase history."
      />

      <div className="rounded-lg border bg-background p-4 text-xs text-muted-foreground">
        Frontend demonstration — these are sample
        customer accounts, not real registered users.
      </div>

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

              <p className="mt-4 text-3xl font-bold tracking-tight tabular-nums">
                {item.value}
              </p>

            </div>
          );
        })}

      </div>

      {/* Customer directory */}
      <section className="rounded-xl border bg-background">

        <div className="flex flex-wrap gap-3 border-b p-5">

          <div className="relative min-w-48 flex-1">

            <Search className="absolute left-3 top-3.5 size-4 text-muted-foreground" />

            <input
              aria-label="Search customers"
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
              placeholder="Search name or email..."
              className="h-11 w-full rounded-lg border bg-background pl-10 pr-3 text-sm"
            />

          </div>

          <select
            aria-label="Customer type"
            value={type}
            onChange={(event) =>
              setType(event.target.value)
            }
            className="h-11 rounded-lg border bg-background px-3 text-sm"
          >
            <option value="all">All customer types</option>
            <option value="UC_STUDENT">UC student</option>
            <option value="NON_UC">Non-UC customer</option>
          </select>

          <select
            aria-label="Verification status"
            value={verification}
            onChange={(event) =>
              setVerification(event.target.value)
            }
            className="h-11 rounded-lg border bg-background px-3 text-sm"
          >
            <option value="all">All verification</option>
            <option value="VERIFIED">Verified</option>
            <option value="PENDING">Pending</option>
            <option value="UNVERIFIED">Unverified</option>
            <option value="REJECTED">Rejected</option>
          </select>

          <button
            type="button"
            onClick={clearFilters}
            className="px-2 text-xs font-medium text-muted-foreground hover:text-foreground"
          >
            Clear filters
          </button>

        </div>

        {filteredCustomers.length > 0 ? (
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
                      className="px-5 py-4 text-xs font-medium text-muted-foreground"
                    >
                      {heading}
                    </th>
                  ))}

                </tr>

              </thead>

              <tbody className="divide-y">

                {filteredCustomers.map((customer) => {
                  const purchases = orders.filter(
                    (order) =>
                      order.customerId === customer.id
                  );

                  const spent = purchases
                    .filter(
                      (order) =>
                        order.status === "COMPLETED"
                    )
                    .reduce(
                      (total, order) =>
                        total + order.total,
                      0
                    );

                  return (
                    <tr
                      key={customer.id}
                      className="hover:bg-secondary/20"
                    >

                      <td className="px-5 py-4">

                        <div className="flex items-center gap-3">

                          <CustomerAvatar
                            name={customer.name}
                          />

                          <div>

                            <p className="whitespace-nowrap font-semibold">
                              {customer.name}
                            </p>

                            <p className="mt-1 text-xs text-muted-foreground">
                              {customer.email}
                            </p>

                          </div>

                        </div>

                      </td>

                      <td className="whitespace-nowrap px-5 py-4 text-xs">
                        {customer.customerType === "UC_STUDENT"
                          ? "UC student"
                          : "Non-UC customer"}
                      </td>

                      <td className="px-5 py-4">
                        <VerificationBadge
                          status={customer.verificationStatus}
                        />
                      </td>

                      <td className="px-5 py-4 font-medium">
                        {purchases.length}
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 font-medium">
                        {formatPrice(spent)}
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 text-xs text-muted-foreground">
                        {formatOrderDate(customer.createdAt)}
                      </td>

                      <td className="px-5 py-4">

                        <button
                          type="button"
                          aria-label={`View ${customer.name}`}
                          onClick={() => {
                            setSelectedId(customer.id);
                            setSelectedOrderId(null);
                          }}
                          className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg border px-3 py-2 text-xs font-medium hover:bg-secondary"
                        >
                          <Eye className="size-4" />
                          View profile
                        </button>

                      </td>

                    </tr>
                  );
                })}

              </tbody>

            </table>

          </div>
        ) : (
          <div className="flex min-h-72 flex-col items-center justify-center gap-4 p-6 text-center">

            <div className="flex size-16 items-center justify-center rounded-full bg-secondary">
              <Users className="size-7" />
            </div>

            <h3 className="font-semibold">
              No customers found
            </h3>

            <p className="text-sm text-muted-foreground">
              Try changing your search or filters.
            </p>

            <button
              type="button"
              onClick={clearFilters}
              className="rounded-lg border px-4 py-2 text-sm"
            >
              Clear filters
            </button>

          </div>
        )}

        <div className="border-t p-5 text-xs text-muted-foreground">
          Showing {filteredCustomers.length} of{" "}
          {customers.length} customers
        </div>

      </section>

      {/* Customer profile drawer */}
      <Sheet
        open={Boolean(selectedCustomer)}
        onOpenChange={(open) => {
          if (!open) {
            setSelectedId(null);
            setSelectedOrderId(null);
          }
        }}
      >

        <SheetContent
          side="right"
          className="w-full overflow-y-auto p-6 sm:max-w-[620px]"
        >

          <SheetHeader className="mb-6">

            <SheetTitle className="text-xl font-bold">
              {selectedOrder
                ? "Order details"
                : "Customer profile"}
            </SheetTitle>

          </SheetHeader>

          {selectedOrder ? (
            <div className="space-y-5">

              <button
                type="button"
                onClick={() => setSelectedOrderId(null)}
                className="inline-flex items-center gap-2 text-sm font-medium"
              >
                <ArrowLeft className="size-4" />
                Back to customer profile
              </button>

              <OrderDetails
                key={selectedOrder.id}
                order={selectedOrder}
              />

            </div>
          ) : selectedCustomer && (
            <div className="space-y-6">

              {/* Profile heading */}
              <section className="rounded-xl border p-5">

                <div className="flex items-center gap-4">

                  <CustomerAvatar
                    name={selectedCustomer.name}
                    large
                  />

                  <div className="min-w-0">

                    <h2 className="text-xl font-bold">
                      {selectedCustomer.name}
                    </h2>

                    <p className="mt-1 break-all text-xs text-muted-foreground">
                      {selectedCustomer.email}
                    </p>

                    <div className="mt-3">
                      <VerificationBadge
                        status={selectedCustomer.verificationStatus}
                      />
                    </div>

                  </div>

                </div>

              </section>

              {/* Customer statistics */}
              <div className="grid grid-cols-2 gap-3">

                <div className="rounded-xl border p-4">

                  <ShoppingBag className="mb-3 size-5 text-muted-foreground" />

                  <p className="text-xs text-muted-foreground">
                    Total orders
                  </p>

                  <p className="mt-2 text-2xl font-bold">
                    {customerOrders.length}
                  </p>

                </div>

                <div className="rounded-xl border p-4">

                  <Wallet className="mb-3 size-5 text-muted-foreground" />

                  <p className="text-xs text-muted-foreground">
                    Total spent
                  </p>

                  <p className="mt-2 text-2xl font-bold">
                    {formatPrice(totalSpent)}
                  </p>

                </div>

              </div>

              {/* Account information */}
              <section className="space-y-5 rounded-xl border p-5">

                <h3 className="text-sm font-semibold">
                  Account information
                </h3>

                <div className="flex items-start gap-3">

                  <UserRound className="mt-1 size-4 text-muted-foreground" />

                  <div>

                    <p className="text-xs text-muted-foreground">
                      Customer type
                    </p>

                    <p className="mt-1 text-sm font-medium">
                      {selectedCustomer.customerType === "UC_STUDENT"
                        ? "UC student"
                        : "Non-UC customer"}
                    </p>

                  </div>

                </div>

                <div className="flex items-start gap-3">

                  <Mail className="mt-1 size-4 text-muted-foreground" />

                  <div>

                    <p className="text-xs text-muted-foreground">
                      Email verification
                    </p>

                    <p className="mt-1 text-sm font-medium">
                      {selectedCustomer.emailVerified
                        ? "Verified email"
                        : "Unverified email"}
                    </p>

                  </div>

                </div>

                <div className="flex items-start gap-3">

                  <CalendarDays className="mt-1 size-4 text-muted-foreground" />

                  <div>

                    <p className="text-xs text-muted-foreground">
                      Account created
                    </p>

                    <p className="mt-1 text-sm font-medium">
                      {formatOrderDate(
                        selectedCustomer.createdAt
                      )}
                    </p>

                  </div>

                </div>

                <div className="flex items-start gap-3">

                  <BadgeCheck className="mt-1 size-4 text-muted-foreground" />

                  <div>

                    <p className="text-xs text-muted-foreground">
                      Delivery eligibility
                    </p>

                    <p className="mt-1 text-sm font-medium">
                      {selectedCustomer.emailVerified &&
                      selectedCustomer.customerType === "UC_STUDENT" &&
                      selectedCustomer.verificationStatus === "VERIFIED"
                        ? "Campus pickup and delivery"
                        : selectedCustomer.emailVerified
                          ? "Campus pickup only"
                          : "Email verification required"}
                    </p>

                  </div>

                </div>

              </section>

              {/* Purchase history */}
              <section className="rounded-xl border">

                <div className="border-b p-5">

                  <h3 className="text-sm font-semibold">
                    Purchase history
                  </h3>

                  <p className="mt-2 text-xs text-muted-foreground">
                    {completedOrders.length} completed orders
                  </p>

                </div>

                {customerOrders.length > 0 ? (
                  <div className="divide-y">

                    {customerOrders.map((order) => (
                      <button
                        key={order.id}
                        type="button"
                        onClick={() =>
                          setSelectedOrderId(order.id)
                        }
                        className="flex w-full flex-wrap items-center justify-between gap-3 p-5 text-left hover:bg-secondary/30"
                      >

                        <div>

                          <p className="text-sm font-semibold">
                            {order.id}
                          </p>

                          <p className="mt-1 text-xs text-muted-foreground">
                            {formatOrderDate(order.createdAt)}
                          </p>

                        </div>

                        <OrderStatus status={order.status} />

                        <p className="text-sm font-semibold">
                          {formatPrice(order.total)}
                        </p>

                      </button>
                    ))}

                  </div>
                ) : (
                  <div className="p-8 text-center">

                    <ShoppingBag className="mx-auto size-8 text-muted-foreground" />

                    <p className="mt-3 text-sm text-muted-foreground">
                      No purchase history available.
                    </p>

                  </div>
                )}

              </section>

            </div>
          )}

        </SheetContent>

      </Sheet>

    </div>
  );
}
