import {
    useEffect,
    useState,
} from "react";

import {
    Alert,
    View,
} from "react-native";

import {
    ShoppingCart,
} from "lucide-react-native";



import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Text } from "@/components/ui/text";

import QuantitySelector from "@/components/QuantitySelector";

import { useCart } from "@/hooks/useCart";

import { formatMoney } from "@shared/utils/money";

import type {
    ApiProduct,
} from "@/types/product.types";

interface Props {
  product: ApiProduct;
  selectedSize: string;
  onViewCart: () => void;
}

export default function AddToCartPanel({
  product,
  selectedSize,
  onViewCart,
}: Props) {
  const {
    addToCart,
    getCartQuantity,
    loading,
  } = useCart();

  const [quantity, setQuantity] =
    useState(1);

  const [error, setError] =
    useState("");

  const stock =
    product.stockBySize?.[selectedSize] || 0;

  const alreadyInCart = getCartQuantity(
    product.id,
    selectedSize
  );

  const available = Math.max(
    0,
    Math.min(stock, 99) - alreadyInCart
  );

  useEffect(() => {
    setQuantity(1);
    setError("");
  }, [product.id, selectedSize]);

  useEffect(() => {
    setQuantity((current) =>
      Math.max(
        1,
        Math.min(current, available)
      )
    );
  }, [available]);

  const canAdd =
    !loading &&
    product.isActive &&
    !!selectedSize &&
    available > 0 &&
    quantity <= available;

  function handleAddToCart() {
    setError("");

    const result = addToCart(
      product,
      selectedSize,
      quantity
    );

    if (!result.success) {
      setError(result.message);
      return;
    }

    setQuantity(1);

    Alert.alert(
      "Added to cart",
      `${product.name} — ${selectedSize}`,
      [
        {
          text: "Continue shopping",
          style: "cancel",
        },
        {
          text: "View cart",
          onPress: onViewCart,
        },
      ]
    );
  }

  return (
    <Card className="gap-4 p-4">

      <Text className="text-lg font-bold">
        Quantity
      </Text>

      <View className="flex-row items-center justify-between">

        <QuantitySelector
          quantity={quantity}
          max={available}
          disabled={!canAdd}
          onChange={setQuantity}
        />

        <Text className="text-sm text-muted-foreground">
          {available} available to add
        </Text>

      </View>

      {alreadyInCart > 0 && (
        <Text className="text-sm text-muted-foreground">
          {alreadyInCart} already in your cart
        </Text>
      )}

      <View className="flex-row items-center justify-between">

        <Text className="text-muted-foreground">
          Subtotal
        </Text>

        <Text className="text-xl font-black text-primary">
          {formatMoney(
            product.priceCentavos * quantity
          )}
        </Text>

      </View>

      {error ? (
        <Text className="text-sm text-destructive">
          {error}
        </Text>
      ) : null}

      <Button
        disabled={!canAdd}
        onPress={handleAddToCart}
      >
        <ShoppingCart
          size={20}
          color="#FFFFFF"
        />

        <Text>
          {!selectedSize
            ? "Select a size"
            : stock === 0
              ? "Out of stock"
              : available === 0
                ? "Stock limit reached"
                : "Add to cart"}
        </Text>
      </Button>

      <Button
        variant="outline"
        onPress={onViewCart}
      >
        <Text>View shopping cart</Text>
      </Button>

    </Card>
  );
}