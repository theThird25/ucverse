import "./global.css";

import {
  SafeAreaProvider,
  SafeAreaView,
} from "react-native-safe-area-context";

import {
  PortalHost,
} from "@rn-primitives/portal";

import {
  StatusBar,
} from "expo-status-bar";

import {
  AuthProvider,
} from "@/context/AuthContext";

import {
  CartProvider,
} from "@/context/CartContext";

import RootNavigator from "@/navigation/RootNavigator";

export default function App() {
  return (
    <SafeAreaProvider>

      <StatusBar style="dark" />

      <SafeAreaView
        style={{
          flex: 1,
          backgroundColor: "#F8FAFC",
        }}
        edges={["top"]}
      >

        <CartProvider>

          <AuthProvider>

            <RootNavigator />

            <PortalHost />

          </AuthProvider>

        </CartProvider>

      </SafeAreaView>

    </SafeAreaProvider>
  );
}