import { useForegroundRefresh } from "@/hooks/useForegroundRefresh";
import {
    Pressable,
    RefreshControl,
    ScrollView,
    View,
} from "react-native";

import {
    ArrowRight,
    CupSoda,
    Shirt,
    ShoppingBag,
} from "lucide-react-native";

import type {
    BottomTabScreenProps,
} from "@react-navigation/bottom-tabs";

import type {
    CompositeScreenProps,
} from "@react-navigation/native";

import type {
    NativeStackScreenProps,
} from "@react-navigation/native-stack";

import {
    Text,
} from "@/components/ui/text";

import {
    Button,
} from "@/components/ui/button";

import {
    Card,
} from "@/components/ui/card";

import ProductCard from "@/components/ProductCard";

import StoreState from "@/components/StoreState";

import {
    useProducts,
} from "@/hooks/useProducts";

import {
    useCategories,
} from "@/hooks/useCategories";

import type {
    MainTabParamList,
    RootStackParamList,
} from "@/navigation/navigation.types";

type Props = CompositeScreenProps<
  BottomTabScreenProps<
    MainTabParamList,
    "Home"
  >,
  NativeStackScreenProps<
    RootStackParamList
  >
>;

export default function HomeScreen({
  navigation,
}: Props) {
  const {
    products,
    loading,
    error,
    refresh,
  } = useProducts({
    featured: true,
    sort: "featured",
  });

  const categoriesState = useCategories();

  function refreshAll() {
    refresh();
    categoriesState.refresh();
  }

  useForegroundRefresh(refreshAll);

  function categoryIcon(name: string) {
    const value = name.toLowerCase();

    if (
      value.includes("apparel") ||
      value.includes("clothing")
    ) {
      return (
        <Shirt
          size={28}
          color="#142B52"
        />
      );
    }

    if (value.includes("drink")) {
      return (
        <CupSoda
          size={28}
          color="#142B52"
        />
      );
    }

    return (
      <ShoppingBag
        size={28}
        color="#142B52"
      />
    );
  }

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentContainerStyle={{
        padding: 16,
        paddingBottom: 32,
      }}
      refreshControl={
        <RefreshControl
          refreshing={
            loading ||
            categoriesState.loading
          }
          onRefresh={refreshAll}
        />
      }
    >
      <View className="mb-5 flex-row items-center gap-3">

        <View className="rounded-xl bg-primary p-3">
          <ShoppingBag
            size={26}
            color="#F4C430"
          />
        </View>

        <View>
          <Text className="text-2xl font-black text-primary">
            UCverse
          </Text>

          <Text className="text-xs text-muted-foreground">
            Official Merchandise
          </Text>
        </View>

      </View>

      <View className="gap-4 rounded-3xl bg-primary p-6">

        <Text className="text-xs font-bold tracking-widest text-secondary">
          WEAR YOUR UC PRIDE
        </Text>

        <Text className="text-4xl font-black text-white">
          Your campus. Your style.
        </Text>

        <Text className="leading-6 text-slate-200">
          Discover official UC merchandise
          and everyday essentials.
        </Text>

        <Button
          className="mt-2 bg-secondary"
          onPress={() =>
            navigation.navigate("Shop", {
              category: "",
            })
          }
        >
          <Text className="font-bold text-primary">
            Shop collection
          </Text>

          <ArrowRight
            size={18}
            color="#142B52"
          />
        </Button>

      </View>

      <Text className="mb-3 mt-7 text-xl font-bold text-primary">
        Shop by category
      </Text>

      {categoriesState.error ? (
        <StoreState
          error={categoriesState.error}
          onRetry={categoriesState.refresh}
        />
      ) : (
        <View className="flex-row flex-wrap gap-3">

          {categoriesState.categories.map(
            (category) => (
              <Pressable
                key={category.id}
                style={{
                  width: "30%",
                  flexGrow: 1,
                }}
                onPress={() =>
                  navigation.navigate("Shop", {
                    category: category.id,
                  })
                }
              >
                <Card className="items-center gap-2 p-4">

                  {categoryIcon(category.name)}

                  <Text
                    numberOfLines={2}
                    className="text-center text-xs font-semibold"
                  >
                    {category.name}
                  </Text>

                </Card>
              </Pressable>
            )
          )}

          {!categoriesState.loading &&
            categoriesState.categories.length === 0 && (
              <Text className="text-muted-foreground">
                No categories available.
              </Text>
            )}

        </View>
      )}

      <View className="mb-3 mt-7 flex-row items-center justify-between">

        <Text className="text-xl font-bold text-primary">
          Featured products
        </Text>

        <Button
          variant="ghost"
          size="sm"
          onPress={() =>
            navigation.navigate("Shop", {
              category: "",
            })
          }
        >
          <Text className="text-primary">
            View all
          </Text>
        </Button>

      </View>

      {loading ||
      error ||
      products.length === 0 ? (
        <StoreState
          loading={loading}
          error={error}
          onRetry={refresh}
        />
      ) : (
        <View className="flex-row flex-wrap justify-between gap-y-4">

          {products.slice(0, 4).map(
            (product) => (
              <View
                key={product.id}
                style={{ width: "48%" }}
              >
                <ProductCard
                  product={product}
                  onPress={() =>
                    navigation.navigate(
                      "ProductDetails",
                      {
                        productId: product.id,
                      }
                    )
                  }
                />
              </View>
            )
          )}

        </View>
      )}

    </ScrollView>
  );
}