import { useState } from "react";

import { Link } from "react-router-dom";

import {
    Bell,
    CheckCheck,
    CircleAlert,
    CircleCheck,
    CreditCard,
    LoaderCircle,
    Package,
    RefreshCw,
    X,
} from "lucide-react";

import { useAuth } from "@/hooks/useAuth";

import { useNotifications } from "@/hooks/useNotifications";

import type {
    NotificationType,
} from "@/types/notification.types";

function getNotificationIcon(
  type: NotificationType
) {

  switch (type) {

    case "PAYMENT_SUCCESS":
      return CircleCheck;

    case "PAYMENT_FAILED":
      return CircleAlert;

    case "ORDER_PLACED":
      return Package;

    case "ORDER_STATUS":
      return Package;

    default:
      return CreditCard;

  }

}

function formatDate(value: string) {

  const date = new Date(value);

  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleString("en-PH");

}

export default function NotificationBell() {

  const { user } = useAuth();

  const [open, setOpen] =
    useState(false);

  const {
    notifications,
    unreadCount,
    loading,
    error,
    updating,
    refresh,
    markAsRead,
    markAllAsRead,
  } = useNotifications();

  if (
    !user ||
    user.role !== "CUSTOMER"
  ) {

    return null;

  }

  return (

    <div className="relative">

      <button
        type="button"
        aria-label={`Notifications, ${unreadCount} unread`}
        aria-expanded={open}
        onClick={() => {

          if (!open) {

            refresh();

          }

          setOpen(!open);

        }}
        className="relative flex size-10 items-center justify-center rounded-full transition-colors hover:bg-secondary"
      >

        <Bell className="size-5" />

        {unreadCount > 0 && (

          <span className="absolute right-0 top-0 flex min-h-4 min-w-4 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold text-white">

            {unreadCount > 99
              ? "99+"
              : unreadCount}

          </span>

        )}

      </button>

      {open && (

        <>

          <button
            type="button"
            aria-label="Close notifications"
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-40 cursor-default"
          />

          <section className="fixed left-3 right-3 top-20 z-50 overflow-hidden rounded-xl border bg-background shadow-xl sm:absolute sm:left-auto sm:right-0 sm:top-12 sm:w-[400px]">

            <div className="flex items-start justify-between gap-3 border-b p-5">

              <div>

                <h2 className="text-lg font-bold">

                  Notifications

                </h2>

                <p className="mt-1 text-xs text-muted-foreground">

                  {unreadCount} unread notifications

                </p>

              </div>

              <button
                type="button"
                aria-label="Close notifications"
                onClick={() =>
                  setOpen(false)
                }
                className="rounded-lg p-2 hover:bg-secondary"
              >

                <X className="size-4" />

              </button>

            </div>

            <div className="flex items-center justify-between gap-3 border-b px-5 py-3">

              <button
                type="button"
                disabled={
                  unreadCount === 0 ||
                  updating
                }
                onClick={() =>
                  void markAllAsRead()
                }
                className="flex items-center gap-2 text-xs font-medium disabled:opacity-40"
              >

                <CheckCheck className="size-4" />

                Mark all as read

              </button>

              <button
                type="button"
                disabled={loading}
                aria-label="Refresh notifications"
                onClick={refresh}
                className="rounded-lg p-2 hover:bg-secondary"
              >

                <RefreshCw
                  className={`size-4 ${
                    loading
                      ? "animate-spin"
                      : ""
                  }`}
                />

              </button>

            </div>

            <div className="max-h-[420px] overflow-y-auto">

              {error && (

                <div
                  role="alert"
                  className="m-4 rounded-lg bg-red-50 p-3 text-xs text-red-700"
                >

                  {error}

                </div>

              )}

              {loading &&
              notifications.length === 0 ? (

                <div className="flex justify-center py-16">

                  <LoaderCircle className="size-6 animate-spin" />

                </div>

              ) : notifications.length === 0 ? (

                <div className="px-6 py-14 text-center">

                  <Bell className="mx-auto mb-4 size-10 text-muted-foreground" />

                  <h3 className="font-semibold">

                    No notifications yet

                  </h3>

                  <p className="mt-2 text-xs text-muted-foreground">

                    Updates about your orders
                    will appear here.

                  </p>

                </div>

              ) : (

                notifications.map(
                  (notification) => {

                    const Icon =
                      getNotificationIcon(
                        notification.type
                      );

                    return (

                      <Link
                        key={notification.id}
                        to={`/account/orders/${encodeURIComponent(notification.orderId)}`}
                        onClick={() => {

                          if (!notification.read) {

                            void markAsRead(
                              notification.id
                            );

                          }

                          setOpen(false);

                        }}
                        className={`flex items-start gap-3 border-b p-4 transition-colors hover:bg-secondary/70 ${
                          notification.read
                            ? ""
                            : "bg-secondary/40"
                        }`}
                      >

                        <div className={`flex size-10 shrink-0 items-center justify-center rounded-full ${
                          notification.type ===
                            "PAYMENT_SUCCESS"
                            ? "bg-green-100 text-green-700"
                            : notification.type ===
                              "PAYMENT_FAILED"
                              ? "bg-red-100 text-red-700"
                              : "bg-secondary"
                        }`}>

                          <Icon className="size-5" />

                        </div>

                        <div className="min-w-0 flex-1">

                          <p className="text-sm font-semibold">

                            {notification.title}

                          </p>

                          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">

                            {notification.message}

                          </p>

                          <p className="mt-2 text-[11px] text-muted-foreground">

                            {formatDate(
                              notification.createdAt
                            )}

                          </p>

                        </div>

                        {!notification.read && (

                          <span
                            aria-label="Unread"
                            className="mt-2 size-2 shrink-0 rounded-full bg-blue-600"
                          />

                        )}

                      </Link>

                    );

                  }
                )

              )}

            </div>

            <div className="border-t p-4 text-center">

              <Link
                to="/account/orders"
                onClick={() =>
                  setOpen(false)
                }
                className="text-xs font-semibold hover:underline"
              >

                View my orders

              </Link>

            </div>

          </section>

        </>

      )}

    </div>

  );

}