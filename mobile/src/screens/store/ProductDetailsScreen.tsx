import {
  useEffect,
  useState,
} from "react";

import {
  Image,
  RefreshControl,
  ScrollView,
  View,
} from "react-native";

import AddToCartPanel from "@/components/AddToCartPanel";

import { Shirt } from "lucide-react-native";

import type {
  NativeStackScreenProps,
} from "@react-navigation/native-stack";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Text } from "@/components/ui/text";

import ProductCard from "@/components/ProductCard";

import StoreState from "@/components/StoreState";

import { productService } from "@/services/product.service";

import { getProductImageUrl } from "@/utils/product-image";

import { formatMoney } from "@shared/utils/money";

import type {
  ApiProduct,
} from "@/types/product.types";

import type {
  RootStackParamList,
} from "@/navigation/navigation.types";

type Props = NativeStackScreenProps<
  RootStackParamList,
  "ProductDetails"
>;

export default function ProductDetailsScreen({
  navigation,
  route,
}: Props) {
  const productId = route.params?.productId;

  const [product, setProduct] =
    useState<ApiProduct | null>(null);

  const [related, setRelated] =
    useState<ApiProduct[]>([]);

  const [selectedSize, setSelectedSize] =
    useState("");

  const [selectedImage, setSelectedImage] =
    useState("");

  const [imageError, setImageError] =
    useState(false);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const [revision, setRevision] =
    useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function loadProduct() {
      setLoading(true);
      setError("");
      setProduct(null);
      setRelated([]);
      setSelectedSize("");
      setImageError(false);

      try {
        if (!productId || !/^[a-zA-Z0-9_-]{1,100}$/.test(productId)) {
          throw new Error("This product is unavailable.");
        }
        const data =
          await productService.getProduct(
            productId,
            controller.signal
          );

        if (controller.signal.aborted) {
          return;
        }

        if (!data.isActive) {
          throw new Error(
            "This product is unavailable."
          );
        }

        setProduct(data);
        setSelectedImage(data.image);

        setSelectedSize(
          data.sizes.find(
            (size) =>
              (data.stockBySize[size] || 0) > 0
          ) || ""
        );

        setLoading(false);

        try {
          const items =
            await productService.getProducts(
              {
                category: data.category,
                sort: "featured",
              },
              controller.signal
            );

          if (!controller.signal.aborted) {
            setRelated(
              items
                .filter(
                  (item) => item.id !== data.id
                )
                .slice(0, 3)
            );
          }
        } catch {
          // Related products are supplementary.
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load product."
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void loadProduct();

    return () => controller.abort();
  }, [productId, revision]);

  function refresh() {
    setRevision((value) => value + 1);
  }

  if (loading || error || !product) {
    return (
      <View className="flex-1 bg-background">
        <StoreState
          loading={loading}
          error={error}
          onRetry={refresh}
        />
      </View>
    );
  }

  const imageUrl =
    getProductImageUrl(selectedImage);

  const images = Array.from(
    new Set(
      [
        product.image,
        ...(product.images || []),
      ].filter(Boolean)
    )
  );

  const selectedStock =
    product.stockBySize[selectedSize] || 0;

  return (
    <ScrollView
      className="flex-1 bg-background"
      refreshControl={
        <RefreshControl
          refreshing={loading}
          onRefresh={refresh}
        />
      }
    >

      <View className="h-80 items-center justify-center bg-slate-100">

        {imageUrl && !imageError ? (
          <Image
            source={{ uri: imageUrl }}
            resizeMode="contain"
            className="h-full w-full"
            onError={() => setImageError(true)}
          />
        ) : (
          <Shirt
            size={100}
            color="#94A3B8"
            strokeWidth={1}
          />
        )}

      </View>

      <View className="gap-4 p-5">

        {images.length > 1 && (
          <ScrollView horizontal>
            <View className="flex-row gap-2">

              {images.map((image, index) => (
                <Button
                  key={image}
                  size="sm"
                  variant={
                    selectedImage === image
                      ? "default"
                      : "outline"
                  }
                  onPress={() => {
                    setImageError(false);
                    setSelectedImage(image);
                  }}
                >
                  <Text>
                    Image {index + 1}
                  </Text>
                </Button>
              ))}

            </View>
          </ScrollView>
        )}

        <View className="flex-row flex-wrap gap-2">

          {product.isFeatured && (
            <Badge className="bg-secondary">
              <Text className="text-primary">
                Featured
              </Text>
            </Badge>
          )}

          <Badge
            variant={
              product.stock > 0
                ? "secondary"
                : "destructive"
            }
          >
            <Text>
              {product.stock > 0
                ? "In stock"
                : "Out of stock"}
            </Text>
          </Badge>

        </View>

        <Text className="text-3xl font-black text-primary">
          {product.name}
        </Text>

        <Text className="text-2xl font-bold text-primary">
          {formatMoney(product.priceCentavos)}
        </Text>

        <Separator />

        <Text className="text-lg font-bold">
          Select size
        </Text>

        <View className="flex-row flex-wrap gap-2">

          {product.sizes.map((size) => {
            const stock =
              product.stockBySize[size] || 0;

            return (
              <Button
                key={size}
                disabled={stock <= 0}
                variant={
                  selectedSize === size
                    ? "default"
                    : "outline"
                }
                onPress={() =>
                  setSelectedSize(size)
                }
              >
                <Text>{size}</Text>
              </Button>
            );
          })}

        </View>

        <Text className="text-sm text-muted-foreground">
          {selectedSize
            ? `${selectedStock} available in ${selectedSize}`
            : "No available size selected"}
        </Text>

        <AddToCartPanel
          product={product}
          selectedSize={selectedSize}
          onViewCart={() =>
            navigation.navigate("Main", {
              screen: "Cart",
            })
          }
        />

        <Separator />

        <Text className="text-lg font-bold">
          Description
        </Text>

        <Text className="leading-6 text-muted-foreground">
          {product.description ||
            "No description available."}
        </Text>

        <Separator />

        {related.length > 0 && (
          <>
            <Text className="text-xl font-bold text-primary">
              Related merchandise
            </Text>

            <View className="flex-row flex-wrap justify-between gap-y-3">

              {related.map((item) => (
                <View
                  key={item.id}
                  style={{ width: "48%" }}
                >
                  <ProductCard
                    product={item}
                    onPress={() =>
                      navigation.push(
                        "ProductDetails",
                        {
                          productId: item.id,
                        }
                      )
                    }
                  />
                </View>
              ))}

            </View>
          </>
        )}

      </View>

    </ScrollView>
  );
}