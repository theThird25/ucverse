import {
    Image,
    View,
} from "react-native";

import {
    ChevronRight,
    Package,
    ShoppingBag,
    Truck,
} from "lucide-react-native";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Text } from "@/components/ui/text";

import OrderStatusBadge from "@/components/OrderStatusBadge";

import PaymentStatusBadge from "@/components/PaymentStatusBadge";

import {
    formatOrderDate,
} from "@/utils/order-lifecycle";

import {
    getProductImageUrl,
} from "@/utils/product-image";

import {
    formatMoney,
} from "@shared/utils/money";

import type {
    ServerOrder,
} from "@/types/order.types";

interface Props {
  order: ServerOrder;
  onPress: () => void;
}

export default function OrderCard({
  order,
  onPress,
}: Props) {
  const items = order.items || [];

  const firstItem = items[0];

  const imageUrl =
    getProductImageUrl(firstItem?.image);

  const itemCount = items.reduce(
    (total, item) => total + item.quantity,
    0
  );

  return (
    <Card className="gap-4 p-4">
      <View className="flex-row items-start justify-between gap-2">
        <View className="flex-1 gap-1">
          <Text className="text-xs text-muted-foreground">
            Order reference
          </Text>

          <Text className="font-bold text-primary">
            {order.reference}
          </Text>

          <Text className="text-xs text-muted-foreground">
            {formatOrderDate(order.createdAt)}
          </Text>
        </View>

        <OrderStatusBadge status={order.status} />
      </View>

      <Separator />

      <View className="flex-row items-center gap-3">
        <View className="h-20 w-20 items-center justify-center overflow-hidden rounded-lg bg-muted">
          {imageUrl ? (
            <Image
              source={{ uri: imageUrl }}
              className="h-full w-full"
              resizeMode="contain"
            />
          ) : (
            <Package size={32} color="#64748B" />
          )}
        </View>

        <View className="flex-1 gap-1">
          <Text className="font-semibold">
            {firstItem?.productName ||
              "UC Merchandise"}
          </Text>

          {firstItem && (
            <Text className="text-xs text-muted-foreground">
              Size: {firstItem.size}
            </Text>
          )}

          <Text className="text-sm text-muted-foreground">
            {itemCount} item(s)
          </Text>

          {items.length > 1 && (
            <Text className="text-xs text-muted-foreground">
              +{items.length - 1} other product line(s)
            </Text>
          )}
        </View>
      </View>

      <View className="flex-row flex-wrap items-center justify-between gap-2">
        <View className="flex-1 flex-row items-center gap-2">
          {order.fulfillmentMethod === "PICKUP" ? (
            <ShoppingBag size={18} color="#64748B" />
          ) : (
            <Truck size={18} color="#64748B" />
          )}

          <Text className="flex-1 text-sm text-muted-foreground">
            {order.fulfillmentMethod === "PICKUP"
              ? order.pickupPoint || "Campus pickup"
              : order.deliveryAddress || "Delivery"}
          </Text>
        </View>

        <PaymentStatusBadge
          status={order.paymentStatus}
        />
      </View>

      <Separator />

      <View className="flex-row items-center justify-between">
        <Text className="text-muted-foreground">
          Order total
        </Text>

        <Text className="text-xl font-black text-primary">
          {formatMoney(order.totalCentavos)}
        </Text>
      </View>

      <Button
        variant="outline"
        onPress={onPress}
      >
        <Text>View order details</Text>

        <ChevronRight
          size={18}
          color="#142B52"
        />
      </Button>
    </Card>
  );
}