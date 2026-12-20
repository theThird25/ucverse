
import {
    Pressable,
    View,
} from "react-native";


import {
    Card,
    CardContent,
} from "@/components/ui/card";

import { Badge } from "@/components/ui/badge";
import { Text } from "@/components/ui/text";

import type {
    ApiProduct,
} from "@/types/product.types";

import {
    formatMoney,
} from "@shared/utils/money";

import ProductImage from "@/components/ProductImage";

interface ProductCardProps {
  product: ApiProduct;
  onPress?: () => void;
}

export default function ProductCard({
  product,
  onPress,
}: ProductCardProps) {


  const outOfStock = product.stock <= 0;

  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
    >
      <Card className="overflow-hidden rounded-2xl border-border bg-white p-0">

        <View className="relative h-40 items-center justify-center bg-slate-100">

          <ProductImage productId={product.id} image={product.image} name={product.name} iconSize={60} />

          {outOfStock ? (
            <Badge
              variant="destructive"
              className="absolute right-2 top-2"
            >
              <Text className="text-[10px]">
                Out of stock
              </Text>
            </Badge>
          ) : product.isFeatured ? (
            <Badge className="absolute left-2 top-2 border-0 bg-secondary">
              <Text className="text-[10px] font-bold text-primary">
                Featured
              </Text>
            </Badge>
          ) : null}

        </View>

        <CardContent className="gap-2 p-3">

          <Text
            numberOfLines={2}
            className="min-h-10 text-sm font-bold text-foreground"
          >
            {product.name}
          </Text>

          <Text className="text-base font-black text-primary">
            {formatMoney(product.priceCentavos)}
          </Text>

          <Text
            className={`text-xs ${
              outOfStock
                ? "text-danger"
                : "text-success"
            }`}
          >
            {outOfStock
              ? "Currently unavailable"
              : `${product.stock} available`}
          </Text>

        </CardContent>

      </Card>
    </Pressable>
  );
}