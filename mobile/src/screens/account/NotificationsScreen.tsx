import {
    useCallback,
    useState,
} from "react";

import {
    ActivityIndicator,
    FlatList,
    View,
} from "react-native";

import {
    ArrowLeft,
    Bell,
    CheckCheck,
    RefreshCw,
} from "lucide-react-native";

import {
    useFocusEffect,
} from "@react-navigation/native";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Text } from "@/components/ui/text";

import NotificationCard from "@/components/NotificationCard";

import OrderDetailsScreen from "@/screens/account/OrderDetailsScreen";

import {
    useNotifications,
} from "@/hooks/useNotifications";

import type {
    AppNotification,
} from "@/types/notification.types";

interface Props {
  onBack: () => void;
}

type Filter = "ALL" | "UNREAD";

export default function NotificationsScreen({
  onBack,
}: Props) {
  const [filter, setFilter] =
    useState<Filter>("ALL");

  const [selectedOrderId, setSelectedOrderId] =
    useState<string | null>(null);

  const {
    notifications,
    unreadCount,
    loading,
    updating,
    error,
    refresh,
    markAsRead,
    markAllAsRead,
  } = useNotifications();

  useFocusEffect(
    useCallback(() => {
      void refresh();
    }, [refresh])
  );

  const filteredNotifications =
    filter === "UNREAD"
      ? notifications.filter(
          (notification) => !notification.read
        )
      : notifications;

  async function handleNotificationPress(
    notification: AppNotification
  ) {
    if (updating) return;

    if (!notification.read) {
      await markAsRead(notification.id);
    }

    if (notification.orderId) {
      setSelectedOrderId(
        notification.orderId
      );
    }
  }

  if (selectedOrderId) {
    return (
      <OrderDetailsScreen
        key={selectedOrderId}
        orderId={selectedOrderId}
        onBack={() => {
          setSelectedOrderId(null);
          void refresh();
        }}
      />
    );
  }

  return (
    <View className="flex-1 bg-background">

      <View className="gap-4 px-4 pb-4 pt-3">

        <View className="flex-row items-center justify-between">

          <Button
            variant="ghost"
            onPress={onBack}
          >

            <ArrowLeft
              size={18}
              color="#142B52"
            />

            <Text>Account</Text>

          </Button>

          <Button
            variant="ghost"
            size="icon"
            disabled={loading || updating}
            onPress={() => {
              void refresh();
            }}
          >

            <RefreshCw
              size={20}
              color="#142B52"
            />

          </Button>

        </View>

        <Text className="text-3xl font-black text-primary">
          Notifications
        </Text>

        <Text className="text-muted-foreground">
          Stay updated on your merchandise
          orders and payments.
        </Text>

        <Card className="gap-3 p-4">

          <View className="flex-row items-center gap-3">

            <View className="rounded-full bg-muted p-3">

              <Bell
                size={26}
                color="#142B52"
              />

            </View>

            <View className="flex-1">

              <Text className="text-xl font-black text-primary">
                {unreadCount}
              </Text>

              <Text className="text-sm text-muted-foreground">
                Unread notifications
              </Text>

            </View>

          </View>

          <Button
            variant="outline"
            disabled={
              unreadCount === 0 ||
              updating ||
              loading
            }
            onPress={() => {
              void markAllAsRead();
            }}
          >

            <CheckCheck
              size={18}
              color="#142B52"
            />

            <Text>Mark all as read</Text>

          </Button>

        </Card>

        <View className="flex-row gap-2">

          <Button
            size="sm"
            variant={
              filter === "ALL"
                ? "default"
                : "outline"
            }
            onPress={() => setFilter("ALL")}
          >

            <Text>
              All ({notifications.length})
            </Text>

          </Button>

          <Button
            size="sm"
            variant={
              filter === "UNREAD"
                ? "default"
                : "outline"
            }
            onPress={() => setFilter("UNREAD")}
          >

            <Text>
              Unread ({unreadCount})
            </Text>

          </Button>

        </View>

      </View>

      {error ? (
        <Card className="mx-4 mb-3 gap-3 border-red-200 bg-red-50 p-4">

          <Text className="text-sm text-destructive">
            {error}
          </Text>

          <Button
            variant="outline"
            onPress={() => {
              void refresh();
            }}
          >

            <Text>Try again</Text>

          </Button>

        </Card>
      ) : null}

      {loading && notifications.length === 0 ? (
        <View className="flex-1 items-center justify-center gap-3">

          <ActivityIndicator
            size="large"
            color="#142B52"
          />

          <Text className="text-muted-foreground">
            Loading notifications...
          </Text>

        </View>
      ) : (
        <FlatList
          data={filteredNotifications}
          keyExtractor={(item) => item.id}
          refreshing={loading}
          onRefresh={() => {
            void refresh();
          }}
          contentContainerStyle={{
            paddingHorizontal: 16,
            paddingBottom: 32,
            gap: 12,
            flexGrow: 1,
          }}
          renderItem={({ item }) => (
            <NotificationCard
              notification={item}
              disabled={updating}
              onPress={() => {
                void handleNotificationPress(
                  item
                );
              }}
            />
          )}
          ListEmptyComponent={
            error ? undefined : (
              <View className="flex-1 items-center justify-center gap-3 px-6 py-12">

                <View className="rounded-full bg-muted p-6">

                  <Bell
                    size={48}
                    color="#142B52"
                  />

                </View>

                <Text className="text-xl font-bold text-primary">
                  {filter === "UNREAD"
                    ? "You're all caught up"
                    : "No notifications yet"}
                </Text>

                <Text className="text-center text-muted-foreground">
                  {filter === "UNREAD"
                    ? "You have no unread notifications."
                    : "Updates about your orders and payments will appear here."}
                </Text>

              </View>
            )
          }
        />
      )}

    </View>
  );
}