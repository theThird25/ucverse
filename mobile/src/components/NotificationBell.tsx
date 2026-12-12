import {
    Pressable,
    View,
} from "react-native";

import { Bell } from "lucide-react-native";

import { Text } from "@/components/ui/text";

interface Props {
  unreadCount: number;
  onPress: () => void;
}

export default function NotificationBell({
  unreadCount,
  onPress,
}: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Notifications, ${unreadCount} unread`}
      onPress={onPress}
      className="relative h-14 w-14 items-center justify-center rounded-xl border border-border bg-background"
    >
      <Bell
        size={25}
        color="#142B52"
      />

      {unreadCount > 0 && (
        <View className="absolute -right-1 -top-1 min-h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1">

          <Text className="text-xs font-bold text-white">
            {unreadCount > 99
              ? "99+"
              : unreadCount}
          </Text>

        </View>
      )}
    </Pressable>
  );
}