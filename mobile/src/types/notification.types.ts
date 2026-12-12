export interface AppNotification {
  id: string;
  orderId: string;
  orderReference: string;
  title: string;
  message: string;
  type: string;
  read: boolean;
  createdAt: string;
}

export interface UnreadNotificationCount {
  count: number;
}