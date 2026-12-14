import { useEffect, useRef } from "react";
import { AppState } from "react-native";
import { useIsFocused } from "@react-navigation/native";

// The screen's data effect already handles its initial load.
export function useForegroundRefresh(refresh: () => void) {
  const focused = useIsFocused();
  const latest = useRef(refresh);
  const wasFocused = useRef(focused);
  useEffect(() => { latest.current = refresh; }, [refresh]);
  useEffect(() => {
    if (focused && !wasFocused.current) latest.current();
    wasFocused.current = focused;
    if (!focused) return;
    const subscription = AppState.addEventListener("change", state => {
      if (state === "active") latest.current();
    });
    return () => subscription.remove();
  }, [focused]);
}
