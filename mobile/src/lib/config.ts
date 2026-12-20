import { emulatorSettings } from "../../../shared/src/emulator";

export const local = emulatorSettings(
  process.env.EXPO_PUBLIC_EMULATOR_PROJECT, process.env.EXPO_PUBLIC_EMULATOR_HOST
);

function requireValue(
  value: string | undefined,
  name: string
): string {
  if (
    !value ||
    !value.trim() ||
    value.startsWith("YOUR_")
  ) {
    throw new Error(
      `Missing environment variable: ${name}`
    );
  }

  return value.trim();
}

export const API_URL = local?.apiUrl ?? requireValue(
  process.env.EXPO_PUBLIC_API_URL,
  "EXPO_PUBLIC_API_URL"
).replace(/\/+$/, "");

export const WEB_URL = local?.webUrl ?? requireValue(
  process.env.EXPO_PUBLIC_WEB_URL,
  "EXPO_PUBLIC_WEB_URL"
).replace(/\/+$/, "");

export const FIREBASE_CONFIG = local?.firebase ?? {
  apiKey: requireValue(
    process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
    "EXPO_PUBLIC_FIREBASE_API_KEY"
  ),

  authDomain: requireValue(
    process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
    "EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN"
  ),

  projectId: requireValue(
    process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
    "EXPO_PUBLIC_FIREBASE_PROJECT_ID"
  ),

  storageBucket: requireValue(
    process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET,
    "EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET"
  ),

  messagingSenderId: requireValue(
    process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
    "EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID"
  ),

  appId: requireValue(
    process.env.EXPO_PUBLIC_FIREBASE_APP_ID,
    "EXPO_PUBLIC_FIREBASE_APP_ID"
  ),
};