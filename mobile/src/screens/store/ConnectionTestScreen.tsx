import {
    useCallback,
    useEffect,
    useState,
} from "react";

import {
    ActivityIndicator,
    FlatList,
    Pressable,
    RefreshControl,
    Text,
    View,
} from "react-native";

import {
    SafeAreaView,
} from "react-native-safe-area-context";

import {
    AlertCircle,
    CheckCircle2,
    Package,
    RefreshCw,
    Server,
    ShoppingBag,
} from "lucide-react-native";

import {
    API_URL,
} from "@/lib/config";

import {
    productService,
} from "@/services/product.service";

import type {
    ApiProduct,
    ProductCategory,
} from "@/types/product.types";

import ProductCard from "@/components/ProductCard";

export default function ConnectionTestScreen() {
  const [products, setProducts] =
    useState<ApiProduct[]>([]);

  const [categories, setCategories] =
    useState<ProductCategory[]>([]);

  const [loading, setLoading] =
    useState(true);

  const [refreshing, setRefreshing] =
    useState(false);

  const [error, setError] =
    useState("");

  const [connected, setConnected] =
    useState(false);

  const loadData = useCallback(
    async (
      signal?: AbortSignal
    ) => {
      setError("");

      try {
        const [
          productResult,
          categoryResult,
        ] = await Promise.all([
          productService.getProducts(
            {},
            signal
          ),

          productService.getCategories(
            signal
          ),
        ]);

        if (signal?.aborted) {
          return;
        }

        setProducts(productResult);

        setCategories(categoryResult);

        setConnected(true);
      } catch (err) {
        if (signal?.aborted) {
          return;
        }

        setConnected(false);

        setError(
          err instanceof Error
            ? err.message
            : "Unable to connect to the server."
        );
      } finally {
        if (!signal?.aborted) {
          setLoading(false);
          setRefreshing(false);
        }
      }
    },
    []
  );

  useEffect(() => {
    const controller =
      new AbortController();

    void loadData(
      controller.signal
    );

    return () =>
      controller.abort();
  }, [loadData]);

  function handleRefresh() {
    setRefreshing(true);

    void loadData();
  }

  return (
    <SafeAreaView className="flex-1 bg-background">

      <View className="flex-row items-center justify-between bg-primary px-5 py-5">

        <View className="flex-row items-center">

          <View className="mr-3 h-11 w-11 items-center justify-center rounded-xl bg-white">

            <Text className="text-xl font-black text-primary">
              U.
            </Text>

          </View>

          <View>

            <Text className="text-xl font-bold text-white">
              UCverse
            </Text>

            <Text className="text-xs text-white/60">
              Mobile Merch Store
            </Text>

          </View>

        </View>

        <ShoppingBag
          size={25}
          color="#FFFFFF"
        />

      </View>

      {loading ? (

        <View className="flex-1 items-center justify-center">

          <ActivityIndicator
            size="large"
            color="#142B52"
          />

          <Text className="mt-4 text-sm text-muted">
            Connecting to UCverse...
          </Text>

        </View>

      ) : (

        <FlatList
          data={products}
          keyExtractor={(item) =>
            item.id
          }
          numColumns={2}
          contentContainerStyle={{
            padding: 16,
            flexGrow: 1,
          }}
          columnWrapperStyle={{
            gap: 12,
          }}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              tintColor="#142B52"
              colors={["#142B52"]}
            />
          }
          ListHeaderComponent={

            <View className="mb-5">

              <Text className="text-2xl font-black text-foreground">

                Connection test

              </Text>

              <Text className="mt-2 text-sm leading-6 text-muted">

                Checking the connection between
                the mobile application and
                the UCverse backend.

              </Text>

              <View className="mt-5 rounded-2xl border border-border bg-white p-4">

                <View className="flex-row items-center">

                  <Server
                    size={22}
                    color="#142B52"
                  />

                  <Text className="ml-3 flex-1 font-bold text-foreground">

                    Spring Boot API

                  </Text>

                  {connected ? (

                    <CheckCircle2
                      size={22}
                      color="#16A34A"
                    />

                  ) : (

                    <AlertCircle
                      size={22}
                      color="#DC2626"
                    />

                  )}

                </View>

                <Text className="mt-3 text-xs text-muted">

                  {API_URL}

                </Text>

                <Text
                  className={`mt-3 font-semibold ${
                    connected
                      ? "text-success"
                      : "text-danger"
                  }`}
                >

                  {connected
                    ? "Successfully connected"
                    : "Connection failed"}

                </Text>

              </View>

              {error ? (

                <View className="mt-4 rounded-xl border border-red-200 bg-red-50 p-4">

                  <Text className="text-sm leading-6 text-danger">

                    {error}

                  </Text>

                  <Pressable
                    onPress={handleRefresh}
                    className="mt-4 flex-row items-center justify-center rounded-lg bg-primary p-3"
                  >

                    <RefreshCw
                      size={17}
                      color="#FFFFFF"
                    />

                    <Text className="ml-2 font-bold text-white">

                      Try again

                    </Text>

                  </Pressable>

                </View>

              ) : null}

              <View className="mt-5 flex-row gap-3">

                <View className="flex-1 rounded-xl border border-border bg-white p-4">

                  <Text className="text-xs text-muted">

                    Active products

                  </Text>

                  <Text className="mt-2 text-3xl font-black text-primary">

                    {connected
                      ? products.length
                      : "—"}

                  </Text>

                </View>

                <View className="flex-1 rounded-xl border border-border bg-white p-4">

                  <Text className="text-xs text-muted">

                    Categories

                  </Text>

                  <Text className="mt-2 text-3xl font-black text-primary">

                    {connected
                      ? categories.length
                      : "—"}

                  </Text>

                </View>

              </View>

              <Text className="mb-2 mt-7 text-xl font-bold text-foreground">

                Live merchandise

              </Text>

              <Text className="text-xs text-muted">

                Retrieved from the same backend
                used by the website.

              </Text>

            </View>

          }
          renderItem={({ item }) => (

            <View
              style={{
                width: "48%",
                marginBottom: 12,
              }}
            >

              <ProductCard
                key={`${item.id}-${item.image}`}
                product={item}
              />

            </View>

          )}
          ListEmptyComponent={

            <View className="items-center rounded-2xl border border-border bg-white px-5 py-10">

              <Package
                size={45}
                color="#94A3B8"
              />

              <Text className="mt-4 font-bold text-foreground">

                {connected
                  ? "No merchandise available"
                  : "Unable to load merchandise"}

              </Text>

              <Text className="mt-2 text-center text-sm leading-6 text-muted">

                {connected
                  ? "Add products through the administrator website or run the demo seed script."
                  : "Make sure your backend is running and your phone can reach your computer."}

              </Text>

            </View>

          }
        />

      )}

    </SafeAreaView>
  );
}