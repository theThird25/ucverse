import { View } from "react-native";

import {
    Minus,
    Plus,
} from "lucide-react-native";

import { Button } from "@/components/ui/button";
import { Text } from "@/components/ui/text";

interface Props {
  quantity: number;
  max: number;
  min?: number;
  disabled?: boolean;
  onChange: (quantity: number) => void;
}

export default function QuantitySelector({
  quantity,
  max,
  min = 1,
  disabled = false,
  onChange,
}: Props) {
  return (
    <View className="flex-row items-center gap-2">

      <Button
        variant="outline"
        size="icon"
        accessibilityLabel="Decrease quantity"
        disabled={disabled || quantity <= min}
        onPress={() =>
          onChange(quantity - 1)
        }
      >
        <Minus
          size={18}
          color="#142B52"
        />
      </Button>

      <View className="min-w-10 items-center">
        <Text className="text-lg font-bold">
          {quantity}
        </Text>
      </View>

      <Button
        variant="outline"
        size="icon"
        accessibilityLabel="Increase quantity"
        disabled={disabled || quantity >= max}
        onPress={() =>
          onChange(quantity + 1)
        }
      >
        <Plus
          size={18}
          color="#142B52"
        />
      </Button>

    </View>
  );
}