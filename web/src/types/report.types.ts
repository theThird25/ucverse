export interface ReportFilters {

  startDate: string;
  endDate: string;
}

export interface ReportSummary {

  totalRevenueCentavos: number;
  merchandiseRevenueCentavos: number;
  deliveryRevenueCentavos: number;
  averageOrderValueCentavos: number;

  totalOrders: number;
  completedOrders: number;
  pendingOrders: number;
  processingOrders: number;
  cancelledOrders: number;

  productsSold: number;

  totalProducts: number;
  activeProducts: number;
  inactiveProducts: number;
  lowStockProducts: number;
  outOfStockProducts: number;
  totalStock: number;

  totalCustomers: number;
  newCustomers: number;
  verifiedStudents: number;
  pendingVerifications: number;
}

export interface SalesPoint {

  date: string;
  revenueCentavos: number;
  orders: number;
  unitsSold: number;
}

export interface ProductSales {

  productId: string;
  productName: string;
  unitsSold: number;
  revenueCentavos: number;
}

export interface InventoryAlert {

  productId: string;
  productName: string;
  category: string;
  stock: number;
  lowStockThreshold: number;

  status:
    | "LOW_STOCK"
    | "OUT_OF_STOCK";
}

export interface CustomerPoint {

  date: string;
  registrations: number;
}

export interface ReportResponse {

  startDate: string;
  endDate: string;
  generatedAt: string;

  summary: ReportSummary;

  sales: SalesPoint[];

  bestSellingProducts: ProductSales[];

  inventoryAlerts: InventoryAlert[];

  customerRegistrations: CustomerPoint[];

  orderStatuses: Record<string, number>;

  paymentStatuses: Record<string, number>;

  verificationStatuses: Record<string, number>;
}