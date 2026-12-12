import {
    DarkTheme,
    DefaultTheme,
    type Theme,
} from "@react-navigation/native";

export const THEME = {
  light: {
    background: "hsl(210 40% 98%)",
    foreground: "hsl(222 47% 11%)",
    card: "hsl(0 0% 100%)",
    cardForeground: "hsl(222 47% 11%)",
    popover: "hsl(0 0% 100%)",
    popoverForeground: "hsl(222 47% 11%)",
    primary: "hsl(218 61% 20%)",
    primaryForeground: "hsl(0 0% 100%)",
    secondary: "hsl(45 90% 57%)",
    secondaryForeground: "hsl(218 61% 20%)",
    muted: "hsl(210 40% 96%)",
    mutedForeground: "hsl(215 16% 47%)",
    accent: "hsl(210 40% 96%)",
    accentForeground: "hsl(218 61% 20%)",
    destructive: "hsl(0 72% 51%)",
    border: "hsl(214 32% 91%)",
    input: "hsl(214 32% 91%)",
    ring: "hsl(218 61% 20%)",
  },

  dark: {
    background: "hsl(222 47% 11%)",
    foreground: "hsl(210 40% 98%)",
    card: "hsl(217 33% 17%)",
    cardForeground: "hsl(210 40% 98%)",
    popover: "hsl(217 33% 17%)",
    popoverForeground: "hsl(210 40% 98%)",
    primary: "hsl(45 90% 57%)",
    primaryForeground: "hsl(218 61% 20%)",
    secondary: "hsl(217 33% 25%)",
    secondaryForeground: "hsl(210 40% 98%)",
    muted: "hsl(217 33% 17%)",
    mutedForeground: "hsl(215 20% 65%)",
    accent: "hsl(217 33% 25%)",
    accentForeground: "hsl(210 40% 98%)",
    destructive: "hsl(0 63% 45%)",
    border: "hsl(217 33% 25%)",
    input: "hsl(217 33% 25%)",
    ring: "hsl(45 90% 57%)",
  },
};

export const NAV_THEME: Record<
  "light" | "dark",
  Theme
> = {
  light: {
    ...DefaultTheme,

    colors: {
      ...DefaultTheme.colors,
      background: THEME.light.background,
      border: THEME.light.border,
      card: THEME.light.card,
      notification: THEME.light.destructive,
      primary: THEME.light.primary,
      text: THEME.light.foreground,
    },
  },

  dark: {
    ...DarkTheme,

    colors: {
      ...DarkTheme.colors,
      background: THEME.dark.background,
      border: THEME.dark.border,
      card: THEME.dark.card,
      notification: THEME.dark.destructive,
      primary: THEME.dark.primary,
      text: THEME.dark.foreground,
    },
  },
};