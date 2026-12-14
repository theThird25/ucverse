import { useState } from "react";

import {
    Alert,
    Image,
    View,
} from "react-native";

import {
    Shirt,
    Trash2,
} from "lucide-react-native";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Text } from "@/components/ui/text";

import QuantitySelector from "@/components/QuantitySelector";

import { useCart } from "@/hooks/useCart";

import {
    getProductImageUrl,
} from "@/utils/product-image";

import {
    formatMoney,
} from "@shared/utils/money";

import type {
    CartItem,
} from "@/types/cart.types";

import type {
    ApiProduct,
} from "@/types/product.types";

interface Props {
  item: CartItem;
  product?: ApiProduct;
  unavailable?: boolean;
  validating?: boolean;
}

export default function CartItemCard({
  item,
  product,
  unavailable = false,
  validating = false,
}: Props) {
  const {
    updateQuantity,
    removeFromCart,
  } = useCart();

  const [imageError, setImageError] =
    useState(false);

  const [error, setError] =
    useState("");

  const imageUrl = getProductImageUrl(
    product?.image
  );

  const stock =
    Math.min(99, product?.stockBySize?.[item.size] || 0);

  const invalid =
    unavailable ||
    !product ||
    !product.isActive ||
    !product.sizes.includes(item.size) ||
    item.quantity > stock;

  function handleQuantity(
    quantity: number
  ) {
    if (!product) return;

    const result = updateQuantity(
      product,
      item.size,
      quantity
    );

    setError(
      result.success
        ? ""
        : result.message
    );
  }

  function handleRemove() {
    Alert.alert(
      "Remove item?",
      "Remove this merchandise from your cart?",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Remove",
          style: "destructive",
          onPress: () =>
            removeFromCart(
              item.productId,
              item.size
            ),
        },
      ]
    );
  }

  return (
    <Card className="gap-3 p-4">

      <View className="flex-row gap-3">

        <View className="h-24 w-24 items-center justify-center overflow-hidden rounded-xl bg-muted">

          {imageUrl && !imageError ? (
            <Image
              source={{ uri: imageUrl }}
              resizeMode="contain"
              className="h-full w-full"
              onError={() =>
                setImageError(true)
              }
            />
          ) : (
            <Shirt
              size={42}
              color="#94A3B8"
            />
          )}

        </View>

        <View className="flex-1 gap-1">

          <Text
            numberOfLines={2}
            className="font-bold"
          >
            {product?.name ||
              (unavailable
                ? "Unavailable product"
                : "Cart product")}
          </Text>

          <Text className="text-sm text-muted-foreground">
            Size: {item.size}
          </Text>

          {product && (
            <Text className="font-semibold text-primary">
              {formatMoney(
                product.priceCentavos
              )}
            </Text>
          )}

        </View>

        <Button
          variant="ghost"
          size="icon"
          accessibilityLabel="Remove item"
          onPress={handleRemove}
        >
          <Trash2
            size={20}
            color="#DC2626"
          />
        </Button>

      </View>

      {invalid && !validating && (
        <View className="gap-2 rounded-lg bg-red-50 p-3">

          <Text className="text-sm text-destructive">
            {!product || unavailable
              ? "This product is currently unavailable."
              : `Only ${stock} item(s) available in this size.`}
          </Text>

          {product &&
            product.isActive &&
            stock > 0 &&
            item.quantity > stock && (
              <Button
                size="sm"
                variant="outline"
                onPress={() =>
                  handleQuantity(stock)
                }
              >
                <Text>
                  Reduce quantity to {stock}
                </Text>
              </Button>
            )}

        </View>
      )}

      <View className="flex-row items-center justify-between">

        <QuantitySelector
          quantity={item.quantity}
          max={stock}
          disabled={
            validating ||
            invalid
          }
          onChange={handleQuantity}
        />

        <Text className="text-lg font-bold text-primary">
          {product
            ? formatMoney(
                product.priceCentavos *
                  item.quantity
              )
            : "—"}
        </Text>

      </View>

      {error ? (
        <Text className="text-sm text-destructive">
          {error}
        </Text>
      ) : null}

    </Card>
  );
}