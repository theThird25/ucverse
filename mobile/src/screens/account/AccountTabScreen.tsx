import {
  useCallback,
  useEffect,
  useState,
} from "react";

import {
  ActivityIndicator,
  View,
} from "react-native";

import {
  ChevronRight,
  Package,
} from "lucide-react-native";

import {
  useFocusEffect,
} from "@react-navigation/native";

import type {
  BottomTabScreenProps,
} from "@react-navigation/bottom-tabs";

import { Button } from "@/components/ui/button";
import { Text } from "@/components/ui/text";

import LoginScreen from "@/screens/auth/LoginScreen";

import RegisterScreen from "@/screens/auth/RegisterScreen";

import ForgotPasswordScreen from "@/screens/auth/ForgotPasswordScreen";

import VerifyEmailScreen from "@/screens/auth/VerifyEmailScreen";

import AccountScreen from "@/screens/account/AccountScreen";

import OrdersScreen from "@/screens/account/OrdersScreen";

import NotificationsScreen from "@/screens/account/NotificationsScreen";

import NotificationBell from "@/components/NotificationBell";

import { useAuth } from "@/hooks/useAuth";

import {
  useNotifications,
} from "@/hooks/useNotifications";

import type {
  MainTabParamList,
} from "@/navigation/navigation.types";

type Props = BottomTabScreenProps<
  MainTabParamList,
  "Account"
>;

type AuthView =
  | "LOGIN"
  | "REGISTER"
  | "FORGOT_PASSWORD";

type AccountView =
  | "ACCOUNT"
  | "ORDERS"
  | "NOTIFICATIONS";

interface CustomerAccountProps {
  ordersAt?: number;
  onBrowse: () => void;
}

function CustomerAccount({
  ordersAt,
  onBrowse,
}: CustomerAccountProps) {
  const [view, setView] =
    useState<AccountView>("ACCOUNT");

  useEffect(() => {
    if (ordersAt) setView("ORDERS");
  }, [ordersAt]);

  const {
    unreadCount,
    refresh,
  } = useNotifications();

  useFocusEffect(
    useCallback(() => {
      void refresh();
    }, [refresh])
  );

  function returnToAccount() {
    setView("ACCOUNT");
    void refresh();
  }

  if (view === "ORDERS") {
    return (
      <OrdersScreen
        onBack={returnToAccount}
      />
    );
  }

  if (view === "NOTIFICATIONS") {
    return (
      <NotificationsScreen
        onBack={returnToAccount}
      />
    );
  }

  return (
    <View className="flex-1 bg-background">

      <View className="flex-row items-center gap-3 px-4 pb-2 pt-4">

        <Button
          className="h-14 flex-1"
          onPress={() =>
            setView("ORDERS")
          }
        >

          <Package
            size={23}
            color="#FFFFFF"
          />

          <Text className="flex-1 text-left font-bold">
            My orders
          </Text>

          <ChevronRight
            size={20}
            color="#FFFFFF"
          />

        </Button>

        <NotificationBell
          unreadCount={unreadCount}
          onPress={() =>
            setView("NOTIFICATIONS")
          }
        />

      </View>

      <View className="flex-1">

        <AccountScreen
          onBrowse={onBrowse}
        />

      </View>

    </View>
  );
}

export default function AccountTabScreen({
  route,
  navigation,
}: Props) {
  const {
    user,
    loading,
  } = useAuth();

  const [authView, setAuthView] =
    useState<AuthView>("LOGIN");

  function handleBrowse() {
    navigation.navigate("Home");
  }

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center gap-3 bg-background">

        <ActivityIndicator
          size="large"
          color="#142B52"
        />

        <Text className="text-muted-foreground">
          Loading your account...
        </Text>

      </View>
    );
  }

  if (user && !user.emailVerified) {
    return (
      <VerifyEmailScreen
        onBrowse={handleBrowse}
      />
    );
  }

  if (
    user &&
    user.emailVerified &&
    user.role === "CUSTOMER"
  ) {
    return (
      <CustomerAccount
        key={user.uid}
        ordersAt={route.params?.ordersAt}
        onBrowse={handleBrowse}
      />
    );
  }

  if (authView === "REGISTER") {
    return (
      <RegisterScreen
        onBack={() =>
          setAuthView("LOGIN")
        }
      />
    );
  }

  if (authView === "FORGOT_PASSWORD") {
    return (
      <ForgotPasswordScreen
        onBack={() =>
          setAuthView("LOGIN")
        }
      />
    );
  }

  return (
    <LoginScreen
      onRegister={() =>
        setAuthView("REGISTER")
      }
      onForgotPassword={() =>
        setAuthView("FORGOT_PASSWORD")
      }
      onBrowse={handleBrowse}
    />
  );
}