import { apiRequest } from "@/services/api.service";

import type {
    CustomerNotification,
    UnreadNotificationCount,
} from "@/types/notification.types";

export const notificationService = {

  getNotifications(signal?: AbortSignal) {

    return apiRequest<CustomerNotification[]>(
      "/notifications",
      {
        method: "GET",
        signal,
      }
    );

  },

  getUnreadCount(signal?: AbortSignal) {

    return apiRequest<UnreadNotificationCount>(
      "/notifications/unread-count",
      {
        method: "GET",
        signal,
      }
    );

  },

  markAsRead(notificationId: string) {

    return apiRequest<void>(
      `/notifications/${encodeURIComponent(notificationId)}/read`,
      {
        method: "PATCH",
      }
    );

  },

  markAllAsRead() {

    return apiRequest<void>(
      "/notifications/read-all",
      {
        method: "PATCH",
      }
    );

  },

};