import type {
    ServerOrderStatus,
    ServerPaymentStatus,
} from "@/types/server-order.types";

export interface DashboardRecentOrder {

  id: string;

  reference: string;

  customerName: string;

  status: ServerOrderStatus;

  paymentStatus: ServerPaymentStatus;

  totalCentavos: number;

  createdAt: string;

}

export interface DashboardInventoryAlert {

  productId: string;

  productName: string;

  stock: number;

  lowStockThreshold: number;

}

export interface DashboardResponse {

  totalProducts: number;

  activeProducts: number;

  inactiveProducts: number;

  totalOrders: number;

  pendingOrders: number;

  completedOrders: number;

  cancelledOrders: number;

  processingOrders: number;

  totalCustomers: number;

  verifiedStudents: number;
  nonUcCustomers: number;
  pickupOrders: number;
  deliveryOrders: number;

  pendingVerifications: number;

  totalSalesCentavos: number;

  lowStockProducts: number;

  outOfStockProducts: number;

  recentOrders: DashboardRecentOrder[];

  inventoryAlerts: DashboardInventoryAlert[];

  generatedAt: string;

}