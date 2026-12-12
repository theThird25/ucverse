import {
    NavigationContainer,
} from "@react-navigation/native";

import {
    createNativeStackNavigator,
} from "@react-navigation/native-stack";

import MainTabNavigator from "@/navigation/MainTabNavigator";

import ProductDetailsScreen from "@/screens/store/ProductDetailsScreen";

import {
    NAV_THEME,
} from "@/lib/theme";

import type {
    RootStackParamList,
} from "@/navigation/navigation.types";

const Stack =
  createNativeStackNavigator<RootStackParamList>();

export default function RootNavigator() {
  return (
    <NavigationContainer
      theme={NAV_THEME.light}
    >
      <Stack.Navigator
        initialRouteName="Main"
        screenOptions={{
          headerTintColor: "#142B52",

          headerTitleStyle: {
            fontWeight: "700",
          },

          headerShadowVisible: false,

          contentStyle: {
            backgroundColor: "#F8FAFC",
          },
        }}
      >

        <Stack.Screen
          name="Main"
          component={MainTabNavigator}
          options={{
            headerShown: false,
          }}
        />

        <Stack.Screen
          name="ProductDetails"
          component={ProductDetailsScreen}
          options={{
            title: "Product details",
          }}
        />

      </Stack.Navigator>
    </NavigationContainer>
  );
}