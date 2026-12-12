import {
    ActivityIndicator,
    View,
} from "react-native";

import {
    AlertCircle,
    PackageOpen,
} from "lucide-react-native";

import { Button } from "@/components/ui/button";
import { Text } from "@/components/ui/text";

interface StoreStateProps {
  loading?: boolean;
  error?: string;
  title?: string;
  description?: string;
  onRetry?: () => void;
}

export default function StoreState({
  loading = false,
  error,
  title = "No merchandise available",
  description = "Check back when new products are added.",
  onRetry,
}: StoreStateProps) {
  if (loading) {
    return (
      <View className="items-center justify-center gap-3 py-16">
        <ActivityIndicator
          size="large"
          color="#142B52"
        />

        <Text className="text-muted-foreground">
          Loading merchandise...
        </Text>
      </View>
    );
  }

  return (
    <View className="items-center justify-center gap-3 px-6 py-16">
      {error ? (
        <AlertCircle
          size={48}
          color="#DC2626"
        />
      ) : (
        <PackageOpen
          size={48}
          color="#94A3B8"
        />
      )}

      <Text className="text-center text-lg font-bold">
        {error ? "Something went wrong" : title}
      </Text>

      <Text className="text-center text-muted-foreground">
        {error || description}
      </Text>

      {onRetry && (
        <Button
          variant="outline"
          onPress={onRetry}
        >
          <Text>Refresh</Text>
        </Button>
      )}
    </View>
  );
}