import { itemLabel } from "../../../../shared/src/merchandise";
import { useForegroundRefresh } from "@/hooks/useForegroundRefresh";
import {
  useEffect,
  useState,
} from "react";

import {
  ActivityIndicator,
  Alert,
  RefreshControl,
  ScrollView,
  View,
} from "react-native";

import {
  ArrowRight,
  ShoppingCart,
} from "lucide-react-native";



import type {
  BottomTabScreenProps,
} from "@react-navigation/bottom-tabs";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Text } from "@/components/ui/text";

import CartItemCard from "@/components/CartItemCard";

import AsyncStorage from "@react-native-async-storage/async-storage";
import { checkoutKey } from "@/utils/checkout-key";
import CheckoutScreen from "@/screens/checkout/CheckoutScreen";

import OrderConfirmationScreen from "@/screens/checkout/OrderConfirmationScreen";

import SimulatedPaymentScreen from "@/screens/checkout/SimulatedPaymentScreen";

import { useAuth } from "@/hooks/useAuth";
import { useCart } from "@/hooks/useCart";

import {
  useCartProducts,
} from "@/hooks/useCartProducts";

import {
  formatMoney,
} from "@shared/utils/money";

import type {
  MainTabParamList,
} from "@/navigation/navigation.types";

import type {
  ServerOrder,
} from "@/types/order.types";

type Props = BottomTabScreenProps<
  MainTabParamList,
  "Cart"
>;

export default function CartScreen(props: Props) {
  const { user } = useAuth();
  return <CartSession key={user?.uid ?? "guest"} {...props} />;
}

function CartSession({
  navigation,
}: Props) {
  const [checkoutOwner, setCheckoutOwner] =
    useState<string | null>(null);

  const [createdOrder, setCreatedOrder] =
    useState<ServerOrder | null>(null);

  const [paymentOrder, setPaymentOrder] =
    useState<ServerOrder | null>(null);

  const {
    items,
    cartCount,
    loading: cartLoading,
    storageError,
    retryStorage,
    clearCart,
  } = useCart();

  const {
    user,
    loading: authLoading,
  } = useAuth();

  const {
    products,
    unavailableIds,
    loading,
    error,
    refresh,
    subtotalCentavos,
    hasUnavailableItems,
  } = useCartProducts();

  useForegroundRefresh(refresh);

  // A successful checkout may have consumed the last unit before the response was lost.
  const uid = user?.uid;
  const cartKey = JSON.stringify(items);
  const [savedCart, setSavedCart] = useState<string | null>(null);
  useEffect(() => {
    setSavedCart(null);
    if (!uid || !hasUnavailableItems || checkoutOwner || createdOrder || paymentOrder) return;
    let active = true;
    checkoutKey(uid, cartKey)
      .then(key => AsyncStorage.getItem(key))
      .then(id => { if (active && id) setSavedCart(cartKey); })
      .catch(() => { /* Keep checkout disabled if storage is unavailable. */ });
    return () => { active = false; };
  }, [uid, cartKey, hasUnavailableItems, checkoutOwner, createdOrder, paymentOrder]);

  const recovering = hasUnavailableItems && savedCart === cartKey;
  const canCheckout =
    !cartLoading &&
    !authLoading &&
    !loading &&
    !error &&
    !storageError &&
    (!hasUnavailableItems || recovering) &&
    items.length > 0;

  function resetCheckout() {
    setCheckoutOwner(null);
    setCreatedOrder(null);
    setPaymentOrder(null);
  }

  function handleClearCart() {
    Alert.alert(
      "Clear shopping cart?",
      "All items will be removed from your cart.",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Clear cart",
          style: "destructive",
          onPress: clearCart,
        },
      ]
    );
  }

  function handleCheckout() {
    if (!canCheckout) return;

    if (!user) {
      Alert.alert(
        "Sign in required",
        "Sign in before proceeding to checkout. Your cart will be retained.",
        [
          {
            text: "Cancel",
            style: "cancel",
          },
          {
            text: "Sign in",
            onPress: () =>
              navigation.navigate("Account"),
          },
        ]
      );

      return;
    }

    if (user.role !== "CUSTOMER") {
      Alert.alert(
        "Customer account required",
        "Only customer accounts can place orders."
      );

      return;
    }

    if (!user.emailVerified) {
      Alert.alert(
        "Verify your email",
        "Email verification is required before placing an order.",
        [
          {
            text: "Cancel",
            style: "cancel",
          },
          {
            text: "Verify email",
            onPress: () =>
              navigation.navigate("Account"),
          },
        ]
      );

      return;
    }

    setCreatedOrder(null);
    setPaymentOrder(null);
    setCheckoutOwner(user.uid);
  }

  function handleContinueShopping() {
    resetCheckout();

    navigation.navigate("Shop", {
      category: "",
    });
  }

  function handleGoToAccount() {
    resetCheckout();

    navigation.navigate("Account");
  }

  function handleReturnToCart() {
    resetCheckout();
    refresh();
  }

  function handleOrderCreated(
    order: ServerOrder
  ) {
    setCheckoutOwner(null);

    if (
      order.paymentMethod ===
        "ONLINE_PAYMENT" &&
      order.status === "PENDING" &&
      (
        order.paymentStatus === "UNPAID" ||
        order.paymentStatus === "FAILED"
      )
    ) {
      setCreatedOrder(null);
      setPaymentOrder(order);
      return;
    }

    setPaymentOrder(null);
    setCreatedOrder(order);
  }

  function handlePaymentComplete(
    order: ServerOrder
  ) {
    setPaymentOrder(null);
    setCreatedOrder(order);
  }

  // Online payment screen.
  if (
    paymentOrder &&
    user?.uid === paymentOrder.customerId
  ) {
    return (
      <SimulatedPaymentScreen
        key={paymentOrder.id}
        order={paymentOrder}
        onPaymentComplete={
          handlePaymentComplete
        }
        onBack={(latest) => {
          setCreatedOrder(latest);
          setPaymentOrder(null);
        }}
      />
    );
  }

  // Order confirmation screen.
  if (
    createdOrder &&
    user?.uid === createdOrder.customerId
  ) {
    const canResumePayment =
      createdOrder.paymentMethod ===
        "ONLINE_PAYMENT" &&
      createdOrder.status === "PENDING" &&
      (
        createdOrder.paymentStatus === "UNPAID" ||
        createdOrder.paymentStatus === "FAILED"
      );

    return (
      <View className="flex-1 bg-background">

        <OrderConfirmationScreen
          order={createdOrder}
          onUpdated={latest => setCreatedOrder(previous =>
            previous?.id === latest.id ? latest : previous
          )}
          onContinueShopping={
            handleContinueShopping
          }
          onViewOrders={() => {
            resetCheckout();
            navigation.navigate("Account", {
              ordersAt: Date.now(), orderId: createdOrder.id, owner: user.uid,
            });
          }}
        />

        {canResumePayment && (
          <View className="border-t border-border bg-background p-4">

            <Button
              onPress={() => {
                setPaymentOrder(createdOrder);
                setCreatedOrder(null);
              }}
            >
              <Text>Continue online payment</Text>
            </Button>

          </View>
        )}

      </View>
    );
  }

  // Checkout screen.
  if (
    checkoutOwner &&
    user?.uid === checkoutOwner &&
    user.emailVerified &&
    user.role === "CUSTOMER"
  ) {
    return (
      <CheckoutScreen
        key={user.uid}
        onBack={handleReturnToCart}
        onAccount={handleGoToAccount}
        onOrderCreated={handleOrderCreated}
      />
    );
  }

  // Restore persisted cart.
  if (cartLoading) {
    return (
      <View className="flex-1 items-center justify-center bg-background">

        <ActivityIndicator
          size="large"
          color="#142B52"
        />

        <Text className="mt-3 text-muted-foreground">
          Restoring your cart...
        </Text>

      </View>
    );
  }

  // Empty shopping cart.
  if (items.length === 0) {
    return (
      <View className="flex-1 items-center justify-center gap-4 bg-background px-8">

        <View className="rounded-full bg-muted p-6">

          <ShoppingCart
            size={56}
            color="#142B52"
          />

        </View>

        <Text className="text-2xl font-black text-primary">
          Your cart is empty
        </Text>

        <Text className="text-center text-muted-foreground">
          Discover UC merchandise and add
          your favorite products to your cart.
        </Text>

        {storageError ? (
          <>
            <Text className="text-center text-destructive">{storageError}</Text>
            <Button variant="outline" onPress={retryStorage}><Text>Retry cart storage</Text></Button>
          </>
        ) : null}

        <Button
          onPress={handleContinueShopping}
        >
          <Text>Start shopping</Text>

          <ArrowRight
            size={18}
            color="#FFFFFF"
          />
        </Button>

      </View>
    );
  }

  // Main shopping cart.
  return (
    <ScrollView
      className="flex-1 bg-background"
      contentContainerStyle={{
        padding: 16,
        paddingBottom: 32,
      }}
      refreshControl={
        <RefreshControl
          refreshing={loading}
          onRefresh={refresh}
        />
      }
    >

      <View className="mb-4 flex-row items-center justify-between">

        <Text className="text-2xl font-black text-primary">
          Shopping cart
        </Text>

        <Button
          variant="ghost"
          size="sm"
          onPress={handleClearCart}
        >
          <Text className="text-destructive">
            Clear cart
          </Text>
        </Button>

      </View>

      <Text className="mb-4 text-muted-foreground">
        {itemLabel(cartCount)} in your cart
      </Text>

      {loading && (
        <View className="mb-4 flex-row items-center gap-2">

          <ActivityIndicator
            color="#142B52"
          />

          <Text className="text-sm text-muted-foreground">
            Checking prices and stock...
          </Text>

        </View>
      )}

      {error || storageError ? (
        <Card className="mb-4 gap-3 border-red-200 bg-red-50 p-4">

          <Text className="text-sm text-destructive">
            {error || storageError}
          </Text>

          {storageError && <Button variant="outline" onPress={retryStorage}><Text>Retry cart storage</Text></Button>}
          {error && (
            <Button
              variant="outline"
              onPress={refresh}
            >
              <Text>Retry validation</Text>
            </Button>
          )}

        </Card>
      ) : null}

      <View className="gap-3">

        {items.map((item) => (
          <CartItemCard
            key={JSON.stringify([
              item.productId,
              item.size,
            ])}
            item={item}
            product={
              products[item.productId]
            }
            unavailable={
              unavailableIds.includes(
                item.productId
              )
            }
            validating={
              loading || !!error
            }
          />
        ))}

      </View>

      <Card className="mt-5 gap-4 p-5">

        <Text className="text-xl font-bold">
          Order summary
        </Text>

        <Separator />

        <View className="flex-row justify-between">

          <Text className="text-muted-foreground">
            Subtotal
          </Text>

          <Text className="font-semibold">
            {loading || error
              ? "Checking..."
              : formatMoney(
                  subtotalCentavos
                )}
          </Text>

        </View>

        <View className="flex-row justify-between">

          <Text className="text-muted-foreground">
            Delivery fee
          </Text>

          <Text className="font-semibold">
            {formatMoney(0)}
          </Text>

        </View>

        <Separator />

        <View className="flex-row items-center justify-between">

          <Text className="text-lg font-bold">
            Total
          </Text>

          <Text className="text-2xl font-black text-primary">
            {loading || error
              ? "—"
              : formatMoney(
                  subtotalCentavos
                )}
          </Text>

        </View>

        {hasUnavailableItems &&
          !loading &&
          !error && (
            <Text className="text-sm text-destructive">
              Resolve unavailable items or
              insufficient stock before checkout.
              The displayed total may be incomplete.
            </Text>
          )}

        {!user && (
          <Text className="text-sm text-muted-foreground">
            Sign in to place your order.
            Your cart will be retained.
          </Text>
        )}

        {user && !user.emailVerified && (
          <Text className="text-sm text-muted-foreground">
            Verify your email address before
            placing an order.
          </Text>
        )}

        <Button
          disabled={!canCheckout}
          onPress={handleCheckout}
        >
          <Text>
            {!user
              ? "Sign in to checkout"
              : !user.emailVerified
                ? "Verify email to checkout"
                : recovering ? "Check interrupted checkout" : "Proceed to checkout"}
          </Text>

          <ArrowRight
            size={18}
            color="#FFFFFF"
          />
        </Button>

        <Button
          variant="outline"
          onPress={handleContinueShopping}
        >
          <Text>Continue shopping</Text>
        </Button>

      </Card>

    </ScrollView>
  );
}