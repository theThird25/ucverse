import {
    Pressable,
    View,
} from "react-native";

import {
    CheckCircle,
    Circle,
    Lock,
    ShoppingBag,
    Truck,
} from "lucide-react-native";

import { Text } from "@/components/ui/text";

import type {
    FulfillmentMethod,
} from "@/types/checkout.types";

interface Props {
  value: FulfillmentMethod;
  canDeliver: boolean;
  pickupPoint?: string;
  loading?: boolean;
  onChange: (value: FulfillmentMethod) => void;
}

export default function FulfillmentSelector({
  value,
  canDeliver,
  pickupPoint,
  loading = false,
  onChange,
}: Props) {
  return (
    <View className="gap-3">

      <Pressable
        className={`flex-row items-center gap-3 rounded-xl border p-4 ${
          value === "PICKUP"
            ? "border-primary bg-blue-50"
            : "border-border"
        }`}
        onPress={() => onChange("PICKUP")}
      >

        <ShoppingBag
          size={26}
          color="#142B52"
        />

        <View className="flex-1 gap-1">

          <Text className="font-bold">
            Campus pickup
          </Text>

          <Text className="text-sm text-muted-foreground">
            Collect at {pickupPoint || "the designated campus pickup location"}.
            {!loading && !canDeliver && " Bring a valid ID and your order number."}
          </Text>

        </View>

        {value === "PICKUP" ? (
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

      <Pressable
        disabled={!canDeliver || loading}
        className={`flex-row items-center gap-3 rounded-xl border p-4 ${
          !canDeliver
            ? "border-border bg-muted opacity-70"
            : value === "DELIVERY"
              ? "border-primary bg-blue-50"
              : "border-border"
        }`}
        onPress={() => onChange("DELIVERY")}
      >

        <Truck
          size={26}
          color="#142B52"
        />

        <View className="flex-1 gap-1">

          <Text className="font-bold">
            Delivery
          </Text>

          <Text className="text-sm text-muted-foreground">
            {loading
              ? "Checking eligibility..."
              : canDeliver
                ? "Deliver to your selected address."
                : "Delivery unlocks after UC student verification."}
          </Text>

        </View>

        {!canDeliver ? (
          <Lock
            size={20}
            color="#64748B"
          />
        ) : value === "DELIVERY" ? (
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

    </View>
  );
}