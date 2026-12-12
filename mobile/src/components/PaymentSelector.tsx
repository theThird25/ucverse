import {
    Pressable,
    View,
} from "react-native";

import {
    CheckCircle,
    Circle,
    CreditCard,
    Wallet,
} from "lucide-react-native";

import { Text } from "@/components/ui/text";

import type {
    FulfillmentMethod,
    PaymentMethod,
} from "@/types/checkout.types";

interface Props {
  fulfillmentMethod: FulfillmentMethod;
  value: PaymentMethod;
  onChange: (value: PaymentMethod) => void;
}

export default function PaymentSelector({
  fulfillmentMethod,
  value,
  onChange,
}: Props) {
  return (
    <View className="gap-3">

      {fulfillmentMethod === "PICKUP" && (
        <Pressable
          className={`flex-row items-center gap-3 rounded-xl border p-4 ${
            value === "CASH_ON_PICKUP"
              ? "border-primary bg-blue-50"
              : "border-border"
          }`}
          onPress={() =>
            onChange("CASH_ON_PICKUP")
          }
        >

          <Wallet
            size={26}
            color="#142B52"
          />

          <View className="flex-1 gap-1">

            <Text className="font-bold">
              Cash on pickup
            </Text>

            <Text className="text-sm text-muted-foreground">
              Pay when collecting your merchandise.
            </Text>

          </View>

          {value === "CASH_ON_PICKUP" ? (
            <CheckCircle
              size={22}
              color="#142B52"
            />
          ) : (
            <Circle
              size={22}
              color="#94A3B8"
            />
          )}

        </Pressable>
      )}

      <Pressable
        className={`flex-row items-center gap-3 rounded-xl border p-4 ${
          value === "ONLINE_PAYMENT"
            ? "border-primary bg-blue-50"
            : "border-border"
        }`}
        onPress={() =>
          onChange("ONLINE_PAYMENT")
        }
      >

        <CreditCard
          size={26}
          color="#142B52"
        />

        <View className="flex-1 gap-1">

          <Text className="font-bold">
            Online payment
          </Text>

          <Text className="text-sm text-muted-foreground">
            GCash, Maya or card simulation.
            No real money will be charged.
          </Text>

        </View>

        {value === "ONLINE_PAYMENT" ? (
          <CheckCircle
            size={22}
            color="#142B52"
          />
        ) : (
          <Circle
            size={22}
            color="#94A3B8"
          />
        )}

      </Pressable>

      {fulfillmentMethod === "DELIVERY" && (
        <Text className="text-sm text-muted-foreground">
          Delivery orders require online payment.
        </Text>
      )}

    </View>
  );
}