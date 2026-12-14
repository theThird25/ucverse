import {
    useCallback,
    useEffect,
    useRef,
    useState,
} from "react";

import { AppState } from "react-native";

import { useAuth } from "@/hooks/useAuth";

import {
    notificationService,
} from "@/services/notification.service";

import type {
    AppNotification,
} from "@/types/notification.types";

export function useNotifications(focused: boolean) {
  const { user } = useAuth();

  const uid = user?.uid;

  const enabled =
    focused &&
    !!uid &&
    user?.emailVerified === true &&
    user.role === "CUSTOMER";

  const [notifications, setNotifications] =
    useState<AppNotification[]>([]);

  const [owner, setOwner] =
    useState<string | undefined>();

  const [loading, setLoading] =
    useState(false);

  const [updating, setUpdating] =
    useState(false);

  const [error, setError] =
    useState("");

  const revision = useRef(0);

  const mutationLock = useRef(false);

  const refresh = useCallback(async () => {
    if (!enabled || !uid) return;

    const requestRevision =
      ++revision.current;

    setLoading(true);
    setError("");

    try {
      const result =
        await notificationService.getNotifications();

      if (
        requestRevision !== revision.current
      ) {
        return;
      }

      const sorted = [...result].sort(
        (a, b) =>
          new Date(b.createdAt).getTime() -
          new Date(a.createdAt).getTime()
      );

      setNotifications(sorted);
      setOwner(uid);

    } catch (err) {
      if (
        requestRevision !== revision.current
      ) {
        return;
      }

      setError(
        err instanceof Error
          ? err.message
          : "Unable to load notifications."
      );

    } finally {
      if (
        requestRevision === revision.current
      ) {
        setLoading(false);
      }
    }
  }, [enabled, uid]);

  useEffect(() => {
    setNotifications([]);
    setOwner(undefined);
    setError("");
    setLoading(false);

    if (!enabled) {
      return;
    }

    void refresh();

    const timer = setInterval(() => {
      if (
        AppState.currentState === "active" &&
        !mutationLock.current
      ) {
        void refresh();
      }
    }, 60000);

    const subscription =
      AppState.addEventListener(
        "change",
        (state) => {
          if (
            state === "active" &&
            !mutationLock.current
          ) {
            void refresh();
          }
        }
      );

    return () => {
      revision.current++;
      clearInterval(timer);
      subscription.remove();
    };

  }, [enabled, refresh]);

  const markAsRead = useCallback(
    async (notificationId: string) => {
      if (
        !enabled ||
        mutationLock.current
      ) {
        return false;
      }

      mutationLock.current = true;
      setUpdating(true);
      setError("");

      try {
        await notificationService.markAsRead(
          notificationId
        );

        await refresh();

        return true;

      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to update notification."
        );

        return false;

      } finally {
        mutationLock.current = false;
        setUpdating(false);
      }
    },
    [enabled, refresh]
  );

  const markAllAsRead = useCallback(
    async () => {
      if (
        !enabled ||
        mutationLock.current
      ) {
        return false;
      }

      mutationLock.current = true;
      setUpdating(true);
      setError("");

      try {
        await notificationService.markAllAsRead();

        await refresh();

        return true;

      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to update notifications."
        );

        return false;

      } finally {
        mutationLock.current = false;
        setUpdating(false);
      }
    },
    [enabled, refresh]
  );

  const visibleNotifications =
    enabled && owner === uid
      ? notifications
      : [];

  const unreadCount =
    visibleNotifications.filter(
      (notification) => !notification.read
    ).length;

  return {
    notifications: visibleNotifications,
    unreadCount,
    loading,
    updating,
    error,
    refresh,
    markAsRead,
    markAllAsRead,
  };
}