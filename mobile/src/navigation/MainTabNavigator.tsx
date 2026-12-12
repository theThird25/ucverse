import {
  createBottomTabNavigator,
} from "@react-navigation/bottom-tabs";

import {
  House,
  ShoppingBag,
  ShoppingCart,
  UserRound,
} from "lucide-react-native";

import HomeScreen from "@/screens/store/HomeScreen";

import ShopScreen from "@/screens/store/ShopScreen";

import CartScreen from "@/screens/store/CartScreen";

import AccountTabScreen from "@/screens/account/AccountTabScreen";

import { useCart } from "@/hooks/useCart";

import type {
  MainTabParamList,
} from "@/navigation/navigation.types";

const Tab =
  createBottomTabNavigator<MainTabParamList>();

export default function MainTabNavigator() {

  const { cartCount } = useCart();

  return (
    <Tab.Navigator
      initialRouteName="Home"
      screenOptions={({ route }) => ({
        headerShown: false,

        tabBarActiveTintColor: "#142B52",

        tabBarInactiveTintColor: "#64748B",

        tabBarStyle: {
          backgroundColor: "#FFFFFF",
          borderTopColor: "#E2E8F0",
          paddingTop: 6,
        },

        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: "600",
        },

        tabBarIcon: ({
          color,
          size,
          focused,
        }) => {
          const strokeWidth =
            focused ? 2.5 : 1.8;

          switch (route.name) {
            case "Home":
              return (
                <House
                  size={size}
                  color={color}
                  strokeWidth={strokeWidth}
                />
              );

            case "Shop":
              return (
                <ShoppingBag
                  size={size}
                  color={color}
                  strokeWidth={strokeWidth}
                />
              );

            case "Cart":
              return (
                <ShoppingCart
                  size={size}
                  color={color}
                  strokeWidth={strokeWidth}
                />
              );

            case "Account":
              return (
                <UserRound
                  size={size}
                  color={color}
                  strokeWidth={strokeWidth}
                />
              );
          }
        },
      })}
    >

      <Tab.Screen
        name="Home"
        component={HomeScreen}
      />

      <Tab.Screen
        name="Shop"
        component={ShopScreen}
      />

      <Tab.Screen
        name="Cart"
        component={CartScreen}
        options={{
          tabBarBadge:
            cartCount > 0
              ? cartCount > 99
                ? "99+"
                : cartCount
              : undefined,

          tabBarBadgeStyle: {
            backgroundColor: "#DC2626",
            color: "#FFFFFF",
            fontSize: 10,
          },
        }}
      />

      <Tab.Screen
        name="Account"
        component={AccountTabScreen}
      />

    </Tab.Navigator>
  );
}