
export type OrderStatus =
  | "PENDING"
  | "PROCESSING"
  | "COMPLETED"
  | "CANCELLED";

export interface AdminOrder {
  id: string;
  customer: string;
  date: string;
  total: number;
  status: OrderStatus;
  fulfillment: "PICKUP" | "DELIVERY";
}

export interface MonthlySales {
  month: string;
  amount: number;
}

// Temporary demonstration data.
// Replace with backend responses later.

export const adminOrders: AdminOrder[] = [
  {
    id: "UC-1001",
    customer: "Demo Customer 1",
    date: "2026-12-09",
    total: 899,
    status: "COMPLETED",
    fulfillment: "PICKUP",
  },
  {
    id: "UC-1002",
    customer: "Demo Customer 2",
    date: "2026-12-09",
    total: 499,
    status: "PENDING",
    fulfillment: "PICKUP",
  },
  {
    id: "UC-1003",
    customer: "Demo Customer 3",
    date: "2026-12-08",
    total: 1398,
    status: "PROCESSING",
    fulfillment: "DELIVERY",
  },
  {
    id: "UC-1004",
    customer: "Demo Customer 4",
    date: "2026-12-08",
    total: 1299,
    status: "COMPLETED",
    fulfillment: "PICKUP",
  },
  {
    id: "UC-1005",
    customer: "Demo Customer 5",
    date: "2026-12-07",
    total: 699,
    status: "CANCELLED",
    fulfillment: "PICKUP",
  },
];

export const monthlySales: MonthlySales[] = [
  { month: "Jan", amount: 12000 },
  { month: "Feb", amount: 18500 },
  { month: "Mar", amount: 15200 },
  { month: "Apr", amount: 24000 },
  { month: "May", amount: 19500 },
  { month: "Jun", amount: 28000 },
  { month: "Jul", amount: 26000 },
  { month: "Aug", amount: 34000 },
  { month: "Sep", amount: 29500 },
  { month: "Oct", amount: 38500 },
  { month: "Nov", amount: 42000 },
  { month: "Dec", amount: 48250 },
];

export const adminDemo = {
  pendingVerifications: 12,
};

export function getAdminStatistics() {
  const completedOrders = adminOrders.filter(
    (order) => order.status === "COMPLETED"
  );

  const totalSales = completedOrders.reduce(
    (total, order) => total + order.total,
    0
  );

  const pendingOrders = adminOrders.filter(
    (order) => order.status === "PENDING"
  ).length;

  return {
    totalSales,
    totalOrders: adminOrders.length,
    completedOrders: completedOrders.length,
    pendingOrders,
    pendingVerifications:
      adminDemo.pendingVerifications,
  };
}
