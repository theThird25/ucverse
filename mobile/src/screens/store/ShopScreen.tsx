import { useForegroundRefresh } from "@/hooks/useForegroundRefresh";
import {
  useEffect,
  useState,
} from "react";

import {
  FlatList,
  ScrollView,
  View,
} from "react-native";

import {
  Search,
  SlidersHorizontal,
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

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Text } from "@/components/ui/text";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import ProductCard from "@/components/ProductCard";

import StoreState from "@/components/StoreState";

import { useProducts } from "@/hooks/useProducts";

import { useCategories } from "@/hooks/useCategories";

import type {
  MainTabParamList,
  RootStackParamList,
} from "@/navigation/navigation.types";

import type {
  ProductFilters,
} from "@/types/product.types";

type Props = CompositeScreenProps<
  BottomTabScreenProps<
    MainTabParamList,
    "Shop"
  >,
  NativeStackScreenProps<
    RootStackParamList
  >
>;

type SortOption =
  NonNullable<ProductFilters["sort"]>;

const SORT_OPTIONS: {
  value: SortOption;
  label: string;
}[] = [
  {
    value: "new",
    label: "Newest",
  },
  {
    value: "featured",
    label: "Featured",
  },
  {
    value: "price-low",
    label: "Price: Low to high",
  },
  {
    value: "price-high",
    label: "Price: High to low",
  },
  {
    value: "name",
    label: "Name: A to Z",
  },
];

export default function ShopScreen({
  navigation,
  route,
}: Props) {
  const [search, setSearch] =
    useState("");

  const [debouncedSearch, setDebouncedSearch] =
    useState("");

  const [category, setCategory] =
    useState(route.params?.category || "");

  const [sort, setSort] =
    useState<SortOption>("new");

  const [inStock, setInStock] =
    useState(false);

  const [showFilters, setShowFilters] =
    useState(false);

  const [minimum, setMinimum] =
    useState("");

  const [maximum, setMaximum] =
    useState("");

  const [priceFilter, setPriceFilter] =
    useState<{
      minPrice?: number;
      maxPrice?: number;
    }>({});

  const [filterError, setFilterError] =
    useState("");

  const categoriesState = useCategories();

  useEffect(() => {
    if (route.params?.category !== undefined) {
      setCategory(route.params.category);
    }
  }, [route.params?.category]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim());
    }, 350);

    return () => clearTimeout(timer);
  }, [search]);

  const {
    products,
    loading,
    error,
    refresh,
  } = useProducts({
    search: debouncedSearch || undefined,
    category: category || undefined,
    sort,
    inStock: inStock ? true : undefined,
    ...priceFilter,
  });

  function refreshAll() {
    refresh();
    categoriesState.refresh();
  }
  useForegroundRefresh(refreshAll);

  function applyPriceFilter() {
    const min =
      minimum.trim() === ""
        ? undefined
        : Number(minimum);

    const max =
      maximum.trim() === ""
        ? undefined
        : Number(maximum);

    if (
      (min !== undefined &&
        (!Number.isFinite(min) || min < 0)) ||
      (max !== undefined &&
        (!Number.isFinite(max) || max < 0)) ||
      (min !== undefined &&
        max !== undefined &&
        min > max)
    ) {
      setFilterError(
        "Enter a valid price range."
      );

      return;
    }

    const minPrice =
      min === undefined
        ? undefined
        : Math.round(min * 100);

    const maxPrice =
      max === undefined
        ? undefined
        : Math.round(max * 100);

    if (
      (minPrice !== undefined &&
        !Number.isSafeInteger(minPrice)) ||
      (maxPrice !== undefined &&
        !Number.isSafeInteger(maxPrice))
    ) {
      setFilterError(
        "Price is too large."
      );

      return;
    }

    setFilterError("");

    setPriceFilter({
      minPrice,
      maxPrice,
    });

    setShowFilters(false);
  }

  function resetFilters() {
    setSearch("");
    setDebouncedSearch("");
    setCategory("");
    setSort("new");
    setInStock(false);
    setMinimum("");
    setMaximum("");
    setPriceFilter({});
    setFilterError("");
  }

  const selectedSort =
    SORT_OPTIONS.find(
      (option) => option.value === sort
    ) || SORT_OPTIONS[0];

  return (
    <View className="flex-1 bg-background">

      <View className="gap-3 px-4 pb-3 pt-4">

        <Text className="text-2xl font-black text-primary">
          Shop merchandise
        </Text>

        <View className="relative justify-center">

          <View className="absolute left-3 z-10">
            <Search
              size={19}
              color="#64748B"
            />
          </View>

          <Input
            value={search}
            onChangeText={setSearch}
            placeholder="Search merchandise..."
            className="bg-white pl-10"
          />

        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
        >
          <View className="flex-row gap-2">

            <Button
              size="sm"
              variant={
                category === ""
                  ? "default"
                  : "outline"
              }
              onPress={() => setCategory("")}
              className="rounded-full"
            >
              <Text>All</Text>
            </Button>

            {categoriesState.categories.map(
              (item) => (
                <Button
                  key={item.id}
                  size="sm"
                  variant={
                    category === item.id
                      ? "default"
                      : "outline"
                  }
                  className="rounded-full"
                  onPress={() =>
                    setCategory(item.id)
                  }
                >
                  <Text>{item.name}</Text>
                </Button>
              )
            )}

          </View>
        </ScrollView>

        {categoriesState.error ? (
          <Button
            variant="outline"
            onPress={categoriesState.refresh}
          >
            <Text>Retry loading categories</Text>
          </Button>
        ) : null}

        <View className="flex-row items-center gap-2">

          <View className="flex-1">

            <Select
              value={selectedSort}
              onValueChange={(option) => {
                const selected =
                  SORT_OPTIONS.find(
                    (item) =>
                      item.value === option?.value
                  );

                if (selected) {
                  setSort(selected.value);
                }
              }}
            >
              <SelectTrigger className="bg-white">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>

              <SelectContent>
                {SORT_OPTIONS.map(
                  (option) => (
                    <SelectItem
                      key={option.value}
                      value={option.value}
                      label={option.label}
                    >
                      {option.label}
                    </SelectItem>
                  )
                )}
              </SelectContent>
            </Select>

          </View>

          <Button
            variant="outline"
            onPress={() =>
              setShowFilters((value) => !value)
            }
          >
            <SlidersHorizontal
              size={17}
              color="#142B52"
            />

            <Text>Filters</Text>
          </Button>

        </View>

        {showFilters && (
          <View className="gap-3 rounded-xl border border-border bg-card p-4">

            <Text className="font-bold">
              Price range (PHP)
            </Text>

            <View className="flex-row gap-2">

              <Input
                className="flex-1"
                placeholder="Minimum"
                keyboardType="decimal-pad"
                value={minimum}
                onChangeText={setMinimum}
              />

              <Input
                className="flex-1"
                placeholder="Maximum"
                keyboardType="decimal-pad"
                value={maximum}
                onChangeText={setMaximum}
              />

            </View>

            <View className="flex-row items-center gap-3">

              <Checkbox
                checked={inStock}
                onCheckedChange={setInStock}
              />

              <Text>In-stock products only</Text>

            </View>

            {filterError ? (
              <Text className="text-sm text-destructive">
                {filterError}
              </Text>
            ) : null}

            <View className="flex-row gap-2">

              <Button
                variant="outline"
                className="flex-1"
                onPress={resetFilters}
              >
                <Text>Reset</Text>
              </Button>

              <Button
                className="flex-1"
                onPress={applyPriceFilter}
              >
                <Text>Apply</Text>
              </Button>

            </View>

          </View>
        )}

        <Text className="text-sm text-muted-foreground">
          {loading
            ? "Loading products..."
            : `${products.length} merchandise items`}
        </Text>

      </View>

      <FlatList
        data={products}
        keyExtractor={(item) => item.id}
        numColumns={2}
        refreshing={loading}
        onRefresh={refreshAll}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          paddingHorizontal: 12,
          paddingBottom: 24,
        }}
        renderItem={({ item }) => (
          <View
            style={{
              width: "50%",
              padding: 5,
            }}
          >
            <ProductCard
              product={item}
              onPress={() =>
                navigation.navigate(
                  "ProductDetails",
                  {
                    productId: item.id,
                  }
                )
              }
            />
          </View>
        )}
        ListEmptyComponent={
          <StoreState
            loading={loading}
            error={error}
            title="No products found"
            description="Try changing your search or filters."
            onRetry={refresh}
          />
        }
        ListHeaderComponent={
          error && products.length > 0 ? (
            <StoreState
              error={error}
              onRetry={refresh}
            />
          ) : undefined
        }
      />

    </View>
  );
}