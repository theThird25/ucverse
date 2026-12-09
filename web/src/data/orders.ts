
import type {
  Order,
  OrderStatus,
  Customer,
} from "@/types/order.types";

export const customers: Customer[] = [
  {
    id: "demo-customer-1",
    name: "Demo Customer A",
    email: "customer-a@example.com",
    customerType: "UC_STUDENT",
    verificationStatus: "VERIFIED",
    emailVerified: true,
    createdAt: "2026-12-01T08:00:00Z",
  },
  {
    id: "demo-customer-2",
    name: "Demo Customer B",
    email: "customer-b@example.com",
    customerType: "NON_UC",
    verificationStatus: "UNVERIFIED",
    emailVerified: true,
    createdAt: "2026-12-02T08:00:00Z",
  },
  {
    id: "demo-customer-3",
    name: "Demo Customer C",
    email: "customer-c@example.com",
    customerType: "UC_STUDENT",
    verificationStatus: "PENDING",
    emailVerified: true,
    createdAt: "2026-12-03T08:00:00Z",
  },
];

const initialOrders: Order[] = [
  {
    id: "UC-1001",
    customerId: "demo-customer-1",
    customerName: "Demo Customer A",
    customerEmail: "customer-a@example.com",
    items: [
      {
        productId: "tee",
        productName: "UC Essential Tee",
        image: "/images/products/tee.svg",
        size: "M",
        quantity: 1,
        unitPrice: 499,
      },
    ],
    subtotal: 499,
    deliveryFee: 0,
    total: 499,
    status: "PENDING",
    paymentStatus: "UNPAID",
    paymentMethod: "CASH_ON_PICKUP",
    fulfillmentMethod: "PICKUP",
    createdAt: "2026-12-08T08:00:00Z",
    updatedAt: "2026-12-08T08:00:00Z",
    history: [
      {
        status: "PENDING",
        date: "2026-12-08T08:00:00Z",
        note: "Demo order created.",
      },
    ],
  },
  {
    id: "UC-1002",
    customerId: "demo-customer-2",
    customerName: "Demo Customer B",
    customerEmail: "customer-b@example.com",
    items: [
      {
        productId: "hoodie",
        productName: "Campus Hoodie",
        image: "/images/products/hoodie.svg",
        size: "L",
        quantity: 1,
        unitPrice: 899,
      },
    ],
    subtotal: 899,
    deliveryFee: 0,
    total: 899,
    status: "PROCESSING",
    paymentStatus: "UNPAID",
    paymentMethod: "CASH_ON_PICKUP",
    fulfillmentMethod: "PICKUP",
    createdAt: "2026-12-07T08:00:00Z",
    updatedAt: "2026-12-07T09:00:00Z",
    history: [
      {
        status: "PENDING",
        date: "2026-12-07T08:00:00Z",
        note: "Demo order created.",
      },
      {
        status: "PROCESSING",
        date: "2026-12-07T09:00:00Z",
        note: "Order preparation started.",
      },
    ],
  },
  {
    id: "UC-1003",
    customerId: "demo-customer-1",
    customerName: "Demo Customer A",
    customerEmail: "customer-a@example.com",
    items: [
      {
        productId: "tote",
        productName: "UC Canvas Tote",
        image: "/images/products/tote.svg",
        size: "One size",
        quantity: 1,
        unitPrice: 299,
      },
    ],
    subtotal: 299,
    deliveryFee: 0,
    total: 299,
    status: "COMPLETED",
    paymentStatus: "PAID",
    paymentMethod: "CASH_ON_PICKUP",
    fulfillmentMethod: "PICKUP",
    createdAt: "2026-12-05T08:00:00Z",
    updatedAt: "2026-12-06T08:00:00Z",
    history: [
      {
        status: "PENDING",
        date: "2026-12-05T08:00:00Z",
        note: "Demo order created.",
      },
      {
        status: "PROCESSING",
        date: "2026-12-05T09:00:00Z",
        note: "Order preparation started.",
      },
      {
        status: "READY_FOR_PICKUP",
        date: "2026-12-05T10:00:00Z",
        note: "Order ready for collection.",
      },
      {
        status: "COMPLETED",
        date: "2026-12-06T08:00:00Z",
        note: "Demo pickup completed.",
      },
    ],
  },
  {
    id: "UC-1004",
    customerId: "demo-customer-3",
    customerName: "Demo Customer C",
    customerEmail: "customer-c@example.com",
    items: [
      {
        productId: "tee",
        productName: "UC Essential Tee",
        image: "/images/products/tee.svg",
        size: "S",
        quantity: 2,
        unitPrice: 499,
      },
    ],
    subtotal: 998,
    deliveryFee: 0,
    total: 998,
    status: "PROCESSING",
    paymentStatus: "UNPAID",
    paymentMethod: "CASH_ON_PICKUP",
    fulfillmentMethod: "PICKUP",
    createdAt: "2026-12-08T09:00:00Z",
    updatedAt: "2026-12-08T10:00:00Z",
    history: [
      {
        status: "PENDING",
        date: "2026-12-08T09:00:00Z",
        note: "Demo order created.",
      },
      {
        status: "PROCESSING",
        date: "2026-12-08T10:00:00Z",
        note: "Order preparation started.",
      },
    ],
  },
];

const STORAGE_KEY = "ucverse-demo-orders";

function loadOrders(): Order[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);

    if (!stored) return initialOrders;

    const parsed = JSON.parse(stored);

    return Array.isArray(parsed)
      ? parsed
      : initialOrders;
  } catch {
    return initialOrders;
  }
}

let orders = loadOrders();

const listeners = new Set<() => void>();

export function subscribeOrders(
  listener: () => void
) {
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
  };
}

export function getOrdersSnapshot() {
  return orders;
}

function saveOrders(nextOrders: Order[]) {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(nextOrders)
  );

  orders = nextOrders;

  listeners.forEach((listener) => listener());
}

export function getOrderById(id: string) {
  return orders.find((order) => order.id === id);
}

export function getCustomerById(id: string) {
  return customers.find(
    (customer) => customer.id === id
  );
}

export function getCustomerOrders(id: string) {
  return orders.filter(
    (order) => order.customerId === id
  );
}

export const orderStatusLabels: Record<
  OrderStatus,
  string
> = {
  PENDING: "Pending",
  PROCESSING: "Processing",
  READY_FOR_PICKUP: "Ready for pickup",
  OUT_FOR_DELIVERY: "Out for delivery",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
};

export function getAllowedOrderStatuses(
  order: Order
): OrderStatus[] {
  switch (order.status) {
    case "PENDING":
      return ["PROCESSING", "CANCELLED"];

    case "PROCESSING":
      return order.fulfillmentMethod === "PICKUP"
        ? ["READY_FOR_PICKUP", "CANCELLED"]
        : order.paymentStatus === "PAID"
          ? ["OUT_FOR_DELIVERY", "CANCELLED"]
          : ["CANCELLED"];

    case "READY_FOR_PICKUP":
      return order.paymentStatus === "PAID"
        ? ["COMPLETED", "CANCELLED"]
        : ["CANCELLED"];

    case "OUT_FOR_DELIVERY":
      return order.paymentStatus === "PAID"
        ? ["COMPLETED"]
        : [];

    default:
      return [];
  }
}

export function updateOrderStatus(
  orderId: string,
  status: OrderStatus,
  note: string
) {
  const order = getOrderById(orderId);

  if (!order) {
    throw new Error("Order not found.");
  }

  if (
    !getAllowedOrderStatuses(order).includes(status)
  ) {
    throw new Error("Invalid order status transition.");
  }

  if (
    status === "CANCELLED" &&
    !note.trim()
  ) {
    throw new Error("A cancellation reason is required.");
  }

  if (
    status === "CANCELLED" &&
    order.paymentStatus === "PAID"
  ) {
    throw new Error(
      "Paid orders require a refund workflow before cancellation."
    );
  }

  const date = new Date().toISOString();

  saveOrders(
    orders.map((item) =>
      item.id === orderId
        ? {
            ...item,
            status,
            updatedAt: date,
            history: [
              ...item.history,
              {
                status,
                date,
                note:
                  note.trim() ||
                  `Status changed to ${orderStatusLabels[status]}.`,
              },
            ],
          }
        : item
    )
  );
}

export function confirmDemoPickupPayment(
  orderId: string
) {
  const order = getOrderById(orderId);

  if (!order) {
    throw new Error("Order not found.");
  }

  if (
    order.paymentMethod !== "CASH_ON_PICKUP" ||
    order.paymentStatus !== "UNPAID" ||
    order.status !== "READY_FOR_PICKUP"
  ) {
    throw new Error(
      "This demo order is not eligible for pickup payment confirmation."
    );
  }

  const date = new Date().toISOString();

  saveOrders(
    orders.map((item) =>
      item.id === orderId
        ? {
            ...item,
            paymentStatus: "PAID",
            updatedAt: date,
            history: [
              ...item.history,
              {
                status: item.status,
                date,
                note: "Demo cash payment recorded.",
              },
            ],
          }
        : item
    )
  );
}

export function formatOrderDate(date: string) {
  return new Date(date).toLocaleDateString("en-PH", {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "Asia/Manila",
  });
}
