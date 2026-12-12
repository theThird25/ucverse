import { View } from "react-native";

import {
    Check,
    Circle,
    XCircle,
} from "lucide-react-native";

import { Card } from "@/components/ui/card";
import { Text } from "@/components/ui/text";

import {
    formatOrderDate,
    formatOrderStatus,
    getCurrentTrackingStep,
    getOrderTrackingSteps,
    normalizeOrderStatus,
} from "@/utils/order-lifecycle";

import type {
    ServerOrder,
} from "@/types/order.types";

interface Props {
  order: ServerOrder;
}

export default function OrderTracking({
  order,
}: Props) {
  const steps = getOrderTrackingSteps(order);

  const currentStep =
    getCurrentTrackingStep(order);

  if (order.status === "CANCELLED") {
    return (
      <Card className="gap-3 border-red-200 bg-red-50 p-5">
        <View className="flex-row items-center gap-3">
          <XCircle size={28} color="#DC2626" />

          <Text className="text-lg font-bold text-red-800">
            Order cancelled
          </Text>
        </View>

        <Text className="text-sm text-red-800">
          This order is no longer being processed.
        </Text>
      </Card>
    );
  }

  return (
    <Card className="gap-5 p-5">
      <Text className="text-lg font-bold">
        Order tracking
      </Text>

      {steps.map((step, index) => {
        const completed =
          index < currentStep ||
          order.status === "COMPLETED";

        const active =
          index === currentStep && !completed;

        const reached = completed || active;

        const history = [
          ...(order.history || []),
        ]
          .reverse()
          .find(
            (entry) =>
              normalizeOrderStatus(entry.status) === step
          );

        return (
          <View
            key={step}
            className="flex-row gap-4"
          >
            <View className="items-center">
              <View
                className={`h-9 w-9 items-center justify-center rounded-full ${
                  reached ? "bg-primary" : "bg-muted"
                }`}
              >
                {completed ? (
                  <Check size={20} color="#FFFFFF" />
                ) : active ? (
                  <Circle
                    size={16}
                    color="#FFFFFF"
                    fill="#FFFFFF"
                  />
                ) : (
                  <Text className="text-muted-foreground">
                    {index + 1}
                  </Text>
                )}
              </View>

              {index < steps.length - 1 && (
                <View
                  className={`min-h-10 w-0.5 flex-1 ${
                    completed ? "bg-primary" : "bg-border"
                  }`}
                />
              )}
            </View>

            <View className="flex-1 gap-1 pb-3">
              <Text
                className={`font-semibold ${
                  reached
                    ? "text-primary"
                    : "text-muted-foreground"
                }`}
              >
                {step === "PENDING"
                  ? "Order received"
                  : formatOrderStatus(step)}
              </Text>

              <Text className="text-xs text-muted-foreground">
                {completed
                  ? "Completed"
                  : active
                    ? "Current status"
                    : "Awaiting update"}
              </Text>

              {history?.date && reached && (
                <Text className="text-xs text-muted-foreground">
                  {formatOrderDate(history.date)}
                </Text>
              )}
            </View>
          </View>
        );
      })}
    </Card>
  );
}