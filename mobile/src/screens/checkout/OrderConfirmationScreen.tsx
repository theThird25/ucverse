import {
    ScrollView,
    View,
} from "react-native";

import {
    CheckCircle,
    CreditCard,
    MapPin,
    Package,
} from "lucide-react-native";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Text } from "@/components/ui/text";

import {
    formatMoney,
} from "@shared/utils/money";

import type {
    ServerOrder,
} from "@/types/order.types";

interface Props {
  order: ServerOrder;
  onContinueShopping: () => void;
  onViewOrders: () => void;
}

export default function OrderConfirmationScreen({
  order,
  onContinueShopping,
  onViewOrders,
}: Props) {
  const onlinePending =
    order.paymentMethod === "ONLINE_PAYMENT" &&
    order.paymentStatus !== "PAID";

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentContainerStyle={{
        padding: 16,
        paddingBottom: 40,
      }}
    >

      <View className="items-center gap-3 py-8">

        <View className="rounded-full bg-green-100 p-6">

          <CheckCircle
            size={58}
            color="#16A34A"
          />

        </View>

        <Text className="text-center text-3xl font-black text-primary">
          Order received!
        </Text>

        <Text className="text-center text-muted-foreground">
          Your order has been successfully saved.
        </Text>

      </View>

      <Card className="items-center gap-3 p-6">

        <Text className="text-muted-foreground">
          Order reference
        </Text>

        <Text
          selectable
          className="text-center text-2xl font-black text-primary"
        >
          {order.reference}
        </Text>

        <Text className="text-center text-sm text-muted-foreground">
          Keep this reference for pickup. Check My Orders for updates. We do not send order emails.
        </Text>

      </Card>

      <Card className="mt-4 gap-4 p-5">

        <View className="flex-row items-center gap-2">

          <Package size={24} color="#142B52" />

          <Text className="text-lg font-bold">
            Order details
          </Text>

        </View>

        <Separator />

        <Text>
          Customer: {order.customerName}
        </Text>
        <Text>{order.customerEmail}</Text>
        <Text>{order.contactNumber}</Text>
        <Text>{order.paymentMethod === "CASH_ON_PICKUP" ? "Cash on pickup" : "Simulated online payment"}</Text>

        <Text>
          Order status: {order.status.replace(/_/g, " ")}
        </Text>

        <Text>
          Payment status: {order.paymentStatus}
        </Text>

        <Separator />

        {order.items.map((item) => (
          <View
            key={JSON.stringify([
              item.productId,
              item.size,
            ])}
            className="flex-row gap-3"
          >

            <View className="flex-1">

              <Text className="font-semibold">
                {item.productName}
              </Text>

              <Text className="text-sm text-muted-foreground">
                {item.size} × {item.quantity}
              </Text>

            </View>

            <Text className="font-semibold">
              {formatMoney(
                item.lineTotalCentavos
              )}
            </Text>

          </View>
        ))}

        <Separator />

        <View className="flex-row justify-between">

          <Text>Subtotal</Text>

          <Text>
            {formatMoney(order.subtotalCentavos)}
          </Text>

        </View>

        <View className="flex-row justify-between">

          <Text>Delivery fee</Text>

          <Text>
            {formatMoney(order.deliveryFeeCentavos)}
          </Text>

        </View>

        <Separator />

        <View className="flex-row justify-between">

          <Text className="text-lg font-bold">
            Total
          </Text>

          <Text className="text-xl font-black text-primary">
            {formatMoney(order.totalCentavos)}
          </Text>

        </View>

      </Card>

      <Card className="mt-4 gap-3 p-5">

        <MapPin size={26} color="#142B52" />

        <Text className="text-lg font-bold">
          {order.fulfillmentMethod === "PICKUP"
            ? order.pickupPoint || "Campus pickup"
            : "Delivery address"}
        </Text>

        <Text className="leading-6 text-muted-foreground">
          {order.status === "CANCELLED" ? "Fulfillment cancelled." : order.fulfillmentMethod === "PICKUP"
            ? "Wait until your order is marked ready for pickup before collecting your merchandise. Present your order reference at the designated UC pickup location."
            : order.deliveryAddress}
        </Text>

      </Card>

      <Card className="mt-4 gap-3 p-5">

        <CreditCard size={26} color="#142B52" />

        <Text className="font-bold">
          Payment information
        </Text>

        <Text className="text-muted-foreground">
          {order.status === "CANCELLED" ? "This order was cancelled." : onlinePending
            ? "Your online payment is still pending. The order is saved but has not been paid."
            : order.paymentMethod === "CASH_ON_PICKUP"
              ? "Pay for your merchandise when collecting your order."
              : "Your online payment has been recorded."}
        </Text>

      </Card>

      <Button
        className="mt-6"
        onPress={onViewOrders}
      >
        <Text>View my orders</Text>
      </Button>

      <Button
        variant="outline"
        className="mt-3"
        onPress={onContinueShopping}
      >
        <Text>Continue shopping</Text>
      </Button>

    </ScrollView>
  );
}