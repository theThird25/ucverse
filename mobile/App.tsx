import "./global.css";

import {
  SafeAreaProvider,
} from "react-native-safe-area-context";

import {
  StatusBar,
} from "expo-status-bar";

import ConnectionTestScreen from "@/screens/store/ConnectionTestScreen";

export default function App() {
  return (
    <SafeAreaProvider>

      <StatusBar style="dark" />

      <ConnectionTestScreen />

    </SafeAreaProvider>
  );
}