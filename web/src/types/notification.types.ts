export type NotificationType =
  | "ORDER_PLACED"
  | "ORDER_STATUS"
  | "PAYMENT_SUCCESS"
  | "PAYMENT_FAILED";

export interface CustomerNotification {
  id: string;
  orderId: string;
  orderReference: string;
  title: string;
  message: string;
  type: NotificationType;
  read: boolean;
  createdAt: string;
}

export interface UnreadNotificationCount {
  count: number;
}