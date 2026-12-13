import {
    useCallback,
    useEffect,
    useRef,
    useState,
} from "react";

import {
    ActivityIndicator,
    Alert,
    AppState,
    Image,
    RefreshControl,
    ScrollView,
    View,
} from "react-native";

import {
    ArrowLeft,
    CreditCard,
    History,
    MapPin,
    Package,
    RefreshCw,
    UserRound,
} from "lucide-react-native";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Text } from "@/components/ui/text";

import OrderTracking from "@/components/OrderTracking";

import OrderStatusBadge from "@/components/OrderStatusBadge";

import PaymentStatusBadge from "@/components/PaymentStatusBadge";

import SimulatedPaymentScreen from "@/screens/checkout/SimulatedPaymentScreen";

import { useAuth } from "@/hooks/useAuth";

import {
    orderService,
} from "@/services/order.service";

import {
    canCancelOrder,
    canContinuePayment,
    formatOrderDate,
    formatOrderStatus,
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
  orderId: string;
  onBack: () => void;
}

export default function OrderDetailsScreen({
  orderId,
  onBack,
}: Props) {
  const { user } = useAuth();

  const uid = user?.uid;

  const [order, setOrder] =
    useState<ServerOrder | null>(null);

  const [loading, setLoading] =
    useState(true);

  const [cancelling, setCancelling] =
    useState(false);

  const [paymentOpen, setPaymentOpen] =
    useState(false);

  const [error, setError] =
    useState("");

  const [revision, setRevision] =
    useState(0);

  const cancellingRef = useRef(false);

  const refresh = useCallback(() => {
    setRevision((value) => value + 1);
  }, []);

  useEffect(() => {
    let active = true;

    async function loadOrder() {
      setLoading(true);
      setError("");

      try {
        const result =
          await orderService.getOrder(orderId);

        if (!active) return;

        if (result.customerId !== uid) {
          setOrder(null);
          setError("Order not found.");
          return;
        }

        setOrder(result);

      } catch (err) {
        if (!active) return;

        setError(
          err instanceof Error
            ? err.message
            : "Unable to retrieve order."
        );

      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    if (uid) {
      void loadOrder();
    } else {
      setOrder(null);
      setLoading(false);
    }

    return () => {
      active = false;
    };

  }, [orderId, uid, revision]);

  useEffect(() => {
    const subscription =
      AppState.addEventListener(
        "change",
        (state) => {
          if (state === "active") {
            refresh();
          }
        }
      );

    return () => subscription.remove();

  }, [refresh]);

  async function cancelOrder() {
    if (
      !order ||
      order.customerId !== uid ||
      !canCancelOrder(order) ||
      cancellingRef.current
    ) {
      return;
    }

    cancellingRef.current = true;
    setCancelling(true);
    setError("");

    try {
      await orderService.cancelOrder(order.id);

      const updated =
        await orderService.getOrder(order.id);

      setOrder(updated);

      if (updated.status === "CANCELLED") {
        Alert.alert(
          "Order cancelled",
          "Your order has been cancelled."
        );
      }

    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to confirm cancellation."
      );

    } finally {
      cancellingRef.current = false;
      setCancelling(false);
      refresh();
    }
  }

  function confirmCancellation() {
    Alert.alert(
      "Cancel this order?",
      "This action cannot be undone.",
      [
        {
          text: "Keep order",
          style: "cancel",
        },
        {
          text: "Cancel order",
          style: "destructive",
          onPress: () => {
            void cancelOrder();
          },
        },
      ]
    );
  }

  if (
    paymentOpen &&
    order &&
    order.customerId === uid &&
    user?.emailVerified
  ) {
    return (
      <SimulatedPaymentScreen
        key={order.id}
        order={order}
        onBack={() => {
          setPaymentOpen(false);
          refresh();
        }}
        onPaymentComplete={(updated) => {
          setOrder(updated);
          setPaymentOpen(false);
          refresh();
        }}
      />
    );
  }

  if (loading && !order) {
    return (
      <View className="flex-1 items-center justify-center gap-3 bg-background">
        <ActivityIndicator
          size="large"
          color="#142B52"
        />

        <Text className="text-muted-foreground">
          Loading order details...
        </Text>
      </View>
    );
  }

  if (
    !order ||
    order.customerId !== uid
  ) {
    return (
      <View className="flex-1 justify-center gap-4 bg-background p-6">
        <Text className="text-xl font-bold text-primary">
          Order unavailable
        </Text>

        <Text className="text-destructive">
          {error || "Order not found."}
        </Text>

        <Button onPress={refresh}>
          <Text>Try again</Text>
        </Button>

        <Button
          variant="outline"
          onPress={onBack}
        >
          <Text>Back to my orders</Text>
        </Button>
      </View>
    );
  }

  const allowCancel =
    canCancelOrder(order);

  const allowPayment =
    canContinuePayment(order);

  const actionsDisabled =
    loading ||
    cancelling ||
    !!error ||
    !user?.emailVerified;

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentContainerStyle={{
        padding: 16,
        paddingBottom: 40,
        gap: 16,
      }}
      refreshControl={
        <RefreshControl
          refreshing={loading}
          onRefresh={refresh}
        />
      }
    >
      <View className="flex-row items-center justify-between">
        <Button
          variant="ghost"
          disabled={cancelling}
          onPress={onBack}
        >
          <ArrowLeft size={18} color="#142B52" />

          <Text>My orders</Text>
        </Button>

        <Button
          variant="ghost"
          size="icon"
          disabled={loading || cancelling}
          onPress={refresh}
        >
          <RefreshCw size={20} color="#142B52" />
        </Button>
      </View>

      <Text className="text-3xl font-black text-primary">
        Order details
      </Text>

      {error ? (
        <Card className="gap-3 border-red-200 bg-red-50 p-4">
          <Text className="text-destructive">
            {error}
          </Text>

          <Button
            variant="outline"
            onPress={refresh}
          >
            <Text>Refresh order</Text>
          </Button>
        </Card>
      ) : null}

      <Card className="gap-4 p-5">
        <Text className="text-sm text-muted-foreground">
          Order reference
        </Text>

        <Text
          selectable
          className="text-xl font-black text-primary"
        >
          {order.reference}
        </Text>

        <Text className="text-sm text-muted-foreground">
          Placed on {formatOrderDate(order.createdAt)}
        </Text>

        <Separator />

        <View className="flex-row items-center justify-between">
          <Text>Order status</Text>

          <OrderStatusBadge status={order.status} />
        </View>

        <View className="flex-row items-center justify-between">
          <Text>Payment status</Text>

          <PaymentStatusBadge
            status={order.paymentStatus}
          />
        </View>
      </Card>

      <OrderTracking order={order} />

      {allowPayment && (
        <Card className="gap-3 border-amber-200 bg-amber-50 p-5">
          <Text className="font-bold text-amber-800">
            Payment required
          </Text>

          <Text className="text-sm text-amber-800">
            Complete your online payment before
            your order can be processed.
          </Text>

          <Button
            disabled={actionsDisabled}
            onPress={() => setPaymentOpen(true)}
          >
            <CreditCard
              size={18}
              color="#FFFFFF"
            />

            <Text>Continue online payment</Text>
          </Button>
        </Card>
      )}

      <Card className="gap-4 p-5">
        <View className="flex-row items-center gap-2">
          <Package size={23} color="#142B52" />

          <Text className="text-lg font-bold">
            Purchased merchandise
          </Text>
        </View>

        <Separator />

        {(order.items || []).map((item, index) => {
          const imageUrl =
            getProductImageUrl(item.image);

          return (
            <View
              key={`${item.productId}-${item.size}-${index}`}
              className="flex-row gap-3"
            >
              <View className="h-16 w-16 items-center justify-center overflow-hidden rounded-lg bg-muted">
                {imageUrl ? (
                  <Image
                    source={{ uri: imageUrl }}
                    className="h-full w-full"
                    resizeMode="contain"
                  />
                ) : (
                  <Package size={26} color="#64748B" />
                )}
              </View>

              <View className="flex-1 gap-1">
                <Text className="font-semibold">
                  {item.productName}
                </Text>

                <Text className="text-xs text-muted-foreground">
                  Size: {item.size}
                </Text>

                <Text className="text-xs text-muted-foreground">
                  {formatMoney(item.unitPriceCentavos)}
                  {" × "}
                  {item.quantity}
                </Text>
              </View>

              <Text className="font-semibold">
                {formatMoney(item.lineTotalCentavos)}
              </Text>
            </View>
          );
        })}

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

        <View className="flex-row items-center justify-between">
          <Text className="text-lg font-bold">
            Total
          </Text>

          <Text className="text-xl font-black text-primary">
            {formatMoney(order.totalCentavos)}
          </Text>
        </View>
      </Card>

      <Card className="gap-3 p-5">
        <View className="flex-row items-center gap-2">
          <UserRound size={23} color="#142B52" />

          <Text className="text-lg font-bold">
            Customer information
          </Text>
        </View>

        <Separator />

        <Text className="font-semibold">
          {order.customerName}
        </Text>

        <Text>{order.customerEmail}</Text>

        <Text>{order.contactNumber}</Text>
      </Card>

      <Card className="gap-3 p-5">
        <View className="flex-row items-center gap-2">
          <MapPin size={23} color="#142B52" />

          <Text className="text-lg font-bold">
            Fulfillment information
          </Text>
        </View>

        <Separator />

        <Text className="font-semibold">
          {order.fulfillmentMethod === "PICKUP"
            ? order.pickupPoint || "Campus pickup"
            : "Delivery"}
        </Text>

        <Text className="leading-6 text-muted-foreground">
          {order.fulfillmentMethod === "PICKUP"
            ? order.status === "CANCELLED"
              ? "Pickup is no longer available."
              : order.status === "COMPLETED"
                ? "This order has been completed."
                : order.status === "READY_FOR_PICKUP"
                  ? "Present your order reference at the designated UC pickup location."
                  : "Wait until your order is marked ready for pickup."
            : order.deliveryAddress ||
              "No delivery address recorded."}
        </Text>

        {order.notes ? (
          <>
            <Separator />

            <Text className="font-semibold">
              Order notes
            </Text>

            <Text className="text-muted-foreground">
              {order.notes}
            </Text>
          </>
        ) : null}
      </Card>

      <Card className="gap-3 p-5">
        <View className="flex-row items-center gap-2">
          <CreditCard size={23} color="#142B52" />

          <Text className="text-lg font-bold">
            Payment information
          </Text>
        </View>

        <Separator />

        <Text className="font-semibold">
          {order.paymentMethod === "CASH_ON_PICKUP"
            ? "Cash on pickup"
            : "Online payment (simulated)"}
        </Text>

        <PaymentStatusBadge
          status={order.paymentStatus}
        />

        {order.paymentMethod === "CASH_ON_PICKUP" &&
          order.paymentStatus === "UNPAID" &&
          order.status !== "CANCELLED" && (
            <Text className="text-sm text-muted-foreground">
              Pay when collecting your merchandise.
            </Text>
          )}
      </Card>

      <Card className="gap-4 p-5">
        <View className="flex-row items-center gap-2">
          <History size={23} color="#142B52" />

          <Text className="text-lg font-bold">
            Order history
          </Text>
        </View>

        <Separator />

        {order.history?.length ? (
          [...order.history]
            .reverse()
            .map((entry, index) => (
              <View
                key={`${entry.date}-${index}`}
                className="gap-1 border-l-2 border-primary pl-4"
              >
                <Text className="font-semibold">
                  {formatOrderStatus(entry.status)}
                </Text>

                <Text className="text-xs text-muted-foreground">
                  {formatOrderDate(entry.date)}
                </Text>

                {entry.note ? (
                  <Text className="text-sm text-muted-foreground">
                    {entry.note}
                  </Text>
                ) : null}
              </View>
            ))
        ) : (
          <Text className="text-muted-foreground">
            No order history available.
          </Text>
        )}
      </Card>

      {allowCancel && (
        <Button
          variant="destructive"
          disabled={actionsDisabled}
          onPress={confirmCancellation}
        >
          {cancelling && (
            <ActivityIndicator color="#FFFFFF" />
          )}

          <Text>
            {cancelling
              ? "Cancelling order..."
              : "Cancel order"}
          </Text>
        </Button>
      )}

      <Button
        variant="outline"
        disabled={cancelling}
        onPress={onBack}
      >
        <Text>Back to my orders</Text>
      </Button>
    </ScrollView>
  );
}