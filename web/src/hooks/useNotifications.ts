import {
    useCallback,
    useEffect,
    useState,
} from "react";

import { useAuth } from "@/hooks/useAuth";

import { notificationService } from "@/services/notification.service";

import type {
    CustomerNotification,
} from "@/types/notification.types";

interface NotificationState {
  owner: string;
  items: CustomerNotification[];
  loading: boolean;
  error: string;
}

export function useNotifications() {

  const { user } = useAuth();

  const uid =
    user?.role === "CUSTOMER"
      ? user.uid
      : "";

  const [state, setState] =
    useState<NotificationState>({
      owner: "",
      items: [],
      loading: false,
      error: "",
    });

  const [revision, setRevision] =
    useState(0);

  const [updating, setUpdating] =
    useState(false);

  const refresh = useCallback(() => {

    setRevision(
      (previous) => previous + 1
    );

  }, []);

  useEffect(() => {

    if (!uid) {

      setState({
        owner: "",
        items: [],
        loading: false,
        error: "",
      });

      return;
    }

    let active = true;

    let fetching = false;

    const controller =
      new AbortController();

    async function load() {

      if (fetching || !active) return;

      fetching = true;

      try {

        const result =
          await notificationService
            .getNotifications(
              controller.signal
            );

        if (active) {

          setState({
            owner: uid,
            items: result,
            loading: false,
            error: "",
          });

        }

      } catch (err) {

        if (
          active &&
          !controller.signal.aborted
        ) {

          setState((previous) => ({
            owner: uid,
            items:
              previous.owner === uid
                ? previous.items
                : [],
            loading: false,
            error:
              err instanceof Error
                ? err.message
                : "Unable to load notifications.",
          }));

        }

      } finally {

        fetching = false;

      }

    }

    setState((previous) => ({
      owner: uid,
      items:
        previous.owner === uid
          ? previous.items
          : [],
      loading: true,
      error: "",
    }));

    void load();

    const interval = window.setInterval(
      () => {

        if (
          document.visibilityState === "visible"
        ) {

          void load();

        }

      },
      60000
    );

    return () => {

      active = false;

      controller.abort();

      window.clearInterval(interval);

    };

  }, [uid, revision]);

  const notifications =
    state.owner === uid
      ? state.items
      : [];

  const unreadCount =
    notifications.filter(
      (notification) => !notification.read
    ).length;

  async function markAsRead(id: string) {

    if (!uid) return;

    try {

      await notificationService.markAsRead(id);

      setState((previous) => {

        if (previous.owner !== uid) {
          return previous;
        }

        return {
          ...previous,
          items: previous.items.map(
            (notification) =>
              notification.id === id
                ? {
                    ...notification,
                    read: true,
                  }
                : notification
          ),
        };

      });

      refresh();

    } catch (err) {

      setState((previous) => {

        if (previous.owner !== uid) {
          return previous;
        }

        return {
          ...previous,
          error:
            err instanceof Error
              ? err.message
              : "Unable to update notification.",
        };

      });

    }

  }

  async function markAllAsRead() {

    if (!uid || updating) return;

    setUpdating(true);

    try {

      await notificationService
        .markAllAsRead();

      setState((previous) => {

        if (previous.owner !== uid) {
          return previous;
        }

        return {
          ...previous,
          items: previous.items.map(
            (notification) => ({
              ...notification,
              read: true,
            })
          ),
        };

      });

      refresh();

    } catch (err) {

      setState((previous) => {

        if (previous.owner !== uid) {
          return previous;
        }

        return {
          ...previous,
          error:
            err instanceof Error
              ? err.message
              : "Unable to update notifications.",
        };

      });

    } finally {

      setUpdating(false);

    }

  }

  return {

    notifications,

    unreadCount,

    loading:
      Boolean(uid) &&
      (
        state.owner !== uid ||
        state.loading
      ),

    error:
      state.owner === uid
        ? state.error
        : "",

    updating,

    refresh,

    markAsRead,

    markAllAsRead,

  };

}