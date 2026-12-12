import {
    Pressable,
    View,
} from "react-native";

import {
    Bell,
    ChevronRight,
    CreditCard,
    Package,
    ShieldCheck,
} from "lucide-react-native";

import { Card } from "@/components/ui/card";
import { Text } from "@/components/ui/text";

import {
    formatOrderDate,
} from "@/utils/order-lifecycle";

import type {
    AppNotification,
} from "@/types/notification.types";

interface Props {
  notification: AppNotification;
  disabled?: boolean;
  onPress: () => void;
}

export default function NotificationCard({
  notification,
  disabled,
  onPress,
}: Props) {
  const type =
    (notification.type || "").toUpperCase();

  const NotificationIcon =
    type.includes("PAYMENT")
      ? CreditCard
      : type.includes("VERIFICATION")
        ? ShieldCheck
        : type.includes("ORDER")
          ? Package
          : Bell;

  return (
    <Pressable
      disabled={disabled}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={notification.title}
    >
      <Card
        className={`gap-3 p-4 ${
          notification.read
            ? "border-border"
            : "border-blue-200 bg-blue-50"
        }`}
      >
        <View className="flex-row items-start gap-3">

          <View className="rounded-full bg-muted p-3">

            <NotificationIcon
              size={24}
              color="#142B52"
            />

          </View>

          <View className="flex-1 gap-2">

            <View className="flex-row items-center gap-2">

              <Text className="flex-1 font-bold text-primary">
                {notification.title}
              </Text>

              {!notification.read && (
                <View className="h-2.5 w-2.5 rounded-full bg-blue-600" />
              )}

            </View>

            <Text className="text-sm leading-5 text-muted-foreground">
              {notification.message}
            </Text>

            {notification.orderReference ? (
              <Text className="text-xs font-semibold text-primary">
                {notification.orderReference}
              </Text>
            ) : null}

            <Text className="text-xs text-muted-foreground">
              {formatOrderDate(
                notification.createdAt
              )}
            </Text>

          </View>

          {notification.orderId ? (
            <ChevronRight
              size={18}
              color="#64748B"
            />
          ) : null}

        </View>
      </Card>
    </Pressable>
  );
}