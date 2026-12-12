import {
    apiRequest,
} from "@/services/api.service";

import type {
    AppNotification,
    UnreadNotificationCount,
} from "@/types/notification.types";

export const notificationService = {
  getNotifications(signal?: AbortSignal) {
    return apiRequest<AppNotification[]>(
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