import {
    useCallback,
    useEffect,
    useMemo,
    useState,
} from "react";

import {
    ActivityIndicator,
    AppState,
    FlatList,
    View,
} from "react-native";

import {
    ArrowLeft,
    Package,
    RefreshCw,
    Search,
} from "lucide-react-native";

import {
    useFocusEffect,
} from "@react-navigation/native";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Text } from "@/components/ui/text";

import OrderCard from "@/components/OrderCard";

import OrderDetailsScreen from "@/screens/account/OrderDetailsScreen";

import { useAuth } from "@/hooks/useAuth";

import {
    orderService,
} from "@/services/order.service";

import type {
    ServerOrder,
} from "@/types/order.types";

interface Props {
  onBack: () => void;
}

type OrderFilter =
  | "ALL"
  | "ACTIVE"
  | "COMPLETED"
  | "CANCELLED";

const FILTERS: {
  value: OrderFilter;
  label: string;
}[] = [
  { value: "ALL", label: "All orders" },
  { value: "ACTIVE", label: "Active" },
  { value: "COMPLETED", label: "Completed" },
  { value: "CANCELLED", label: "Cancelled" },
];

export default function OrdersScreen({
  onBack,
}: Props) {
  const { user } = useAuth();

  const uid = user?.uid;

  const [orders, setOrders] =
    useState<ServerOrder[]>([]);

  const [selectedOrderId, setSelectedOrderId] =
    useState<string | null>(null);

  const [search, setSearch] =
    useState("");

  const [filter, setFilter] =
    useState<OrderFilter>("ALL");

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const [revision, setRevision] =
    useState(0);

  const refresh = useCallback(() => {
    setRevision((value) => value + 1);
  }, []);

  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh])
  );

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

  useEffect(() => {
    let active = true;

    async function loadOrders() {
      setLoading(true);
      setError("");

      try {
        const result =
          await orderService.getOrders();

        if (!active) return;

        const customerOrders = result
          .filter(
            (order) =>
              order.customerId === uid
          )
          .sort(
            (a, b) =>
              new Date(b.createdAt).getTime() -
              new Date(a.createdAt).getTime()
          );

        setOrders(customerOrders);

      } catch (err) {
        if (!active) return;

        setError(
          err instanceof Error
            ? err.message
            : "Unable to retrieve your orders."
        );

      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    if (uid) {
      void loadOrders();
    } else {
      setOrders([]);
      setLoading(false);
    }

    return () => {
      active = false;
    };

  }, [uid, revision]);

  const customerOrders = useMemo(
    () =>
      orders.filter(
        (order) => order.customerId === uid
      ),
    [orders, uid]
  );

  const filteredOrders = useMemo(() => {
    const query = search.trim().toLowerCase();

    return customerOrders.filter((order) => {
      const matchesSearch =
        !query ||
        order.reference.toLowerCase().includes(query) ||
        (order.items || []).some(
          (item) =>
            item.productName
              .toLowerCase()
              .includes(query)
        );

      if (!matchesSearch) {
        return false;
      }

      switch (filter) {
        case "ACTIVE":
          return (
            order.status !== "COMPLETED" &&
            order.status !== "CANCELLED"
          );

        case "COMPLETED":
          return order.status === "COMPLETED";

        case "CANCELLED":
          return order.status === "CANCELLED";

        default:
          return true;
      }
    });

  }, [customerOrders, search, filter]);

  const activeCount = customerOrders.filter(
    (order) =>
      order.status !== "COMPLETED" &&
      order.status !== "CANCELLED"
  ).length;

  const completedCount = customerOrders.filter(
    (order) =>
      order.status === "COMPLETED"
  ).length;

  if (!uid) {
    return (
      <View className="flex-1 justify-center gap-4 bg-background p-6">
        <Text className="text-xl font-bold">
          Sign in required
        </Text>

        <Button onPress={onBack}>
          <Text>Return to account</Text>
        </Button>
      </View>
    );
  }

  if (selectedOrderId) {
    return (
      <OrderDetailsScreen
        key={`${uid}-${selectedOrderId}`}
        orderId={selectedOrderId}
        onBack={() => {
          setSelectedOrderId(null);
          refresh();
        }}
      />
    );
  }

  return (
    <View className="flex-1 bg-background">
      <View className="gap-4 px-4 pb-4 pt-3">
        <View className="flex-row items-center justify-between">
          <Button
            variant="ghost"
            onPress={onBack}
          >
            <ArrowLeft
              size={18}
              color="#142B52"
            />

            <Text>Account</Text>
          </Button>

          <Button
            variant="ghost"
            size="icon"
            disabled={loading}
            onPress={refresh}
          >
            <RefreshCw
              size={20}
              color="#142B52"
            />
          </Button>
        </View>

        <Text className="text-3xl font-black text-primary">
          My orders
        </Text>

        <Text className="text-muted-foreground">
          View and track your UCverse merchandise orders.
        </Text>

        <View className="flex-row gap-2">
          <Card className="flex-1 gap-1 p-3">
            <Text className="text-xs text-muted-foreground">
              Total
            </Text>

            <Text className="text-xl font-black text-primary">
              {customerOrders.length}
            </Text>
          </Card>

          <Card className="flex-1 gap-1 p-3">
            <Text className="text-xs text-muted-foreground">
              Active
            </Text>

            <Text className="text-xl font-black text-primary">
              {activeCount}
            </Text>
          </Card>

          <Card className="flex-1 gap-1 p-3">
            <Text className="text-xs text-muted-foreground">
              Completed
            </Text>

            <Text className="text-xl font-black text-primary">
              {completedCount}
            </Text>
          </Card>
        </View>

        <View className="flex-row items-center gap-2">
          <Search size={20} color="#64748B" />

          <Input
            className="flex-1"
            placeholder="Search order or product..."
            value={search}
            onChangeText={setSearch}
            autoCorrect={false}
          />
        </View>

        <View className="flex-row flex-wrap gap-2">
          {FILTERS.map((item) => (
            <Button
              key={item.value}
              size="sm"
              variant={
                filter === item.value
                  ? "default"
                  : "outline"
              }
              onPress={() =>
                setFilter(item.value)
              }
            >
              <Text>{item.label}</Text>
            </Button>
          ))}
        </View>
      </View>

      {error ? (
        <Card className="mx-4 mb-3 gap-3 border-red-200 bg-red-50 p-4">
          <Text className="text-sm text-destructive">
            {error}
          </Text>

          <Button
            variant="outline"
            onPress={refresh}
          >
            <Text>Retry</Text>
          </Button>
        </Card>
      ) : null}

      {loading && customerOrders.length === 0 ? (
        <View className="flex-1 items-center justify-center gap-3">
          <ActivityIndicator
            size="large"
            color="#142B52"
          />

          <Text className="text-muted-foreground">
            Loading your orders...
          </Text>
        </View>
      ) : (
        <FlatList
          data={filteredOrders}
          keyExtractor={(item) => item.id}
          refreshing={loading}
          onRefresh={refresh}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{
            paddingHorizontal: 16,
            paddingBottom: 32,
            gap: 12,
            flexGrow: 1,
          }}
          renderItem={({ item }) => (
            <OrderCard
              order={item}
              onPress={() =>
                setSelectedOrderId(item.id)
              }
            />
          )}
          ListEmptyComponent={
            error ? undefined : (
              <View className="flex-1 items-center justify-center gap-3 px-6 py-12">
                <View className="rounded-full bg-muted p-6">
                  <Package
                    size={48}
                    color="#142B52"
                  />
                </View>

                <Text className="text-xl font-bold text-primary">
                  {customerOrders.length === 0
                    ? "No orders yet"
                    : "No matching orders"}
                </Text>

                <Text className="text-center text-muted-foreground">
                  {customerOrders.length === 0
                    ? "Your merchandise orders will appear here after checkout."
                    : "Try changing your search or selected filter."}
                </Text>

                {customerOrders.length > 0 && (
                  <Button
                    variant="outline"
                    onPress={() => {
                      setSearch("");
                      setFilter("ALL");
                    }}
                  >
                    <Text>Clear filters</Text>
                  </Button>
                )}
              </View>
            )
          }
        />
      )}
    </View>
  );
}