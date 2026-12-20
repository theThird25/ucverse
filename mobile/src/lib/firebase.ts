import {
    getApp,
    getApps,
    initializeApp,
} from "firebase/app";

import {
    connectAuthEmulator,
    getAuth,
    initializeAuth,
} from "firebase/auth";

// @ts-expect-error Firebase React Native persistence export
import { getReactNativePersistence } from "firebase/auth";

import AsyncStorage from "@react-native-async-storage/async-storage";

import { FIREBASE_CONFIG, local } from "@/lib/config";

const app = local ? initializeApp(local.firebase, local.firebase.projectId) :
  getApps().length > 0
    ? getApp()
    : initializeApp(FIREBASE_CONFIG);

function createAuth() {
  try {
    return initializeAuth(app, {
      persistence: getReactNativePersistence(
        AsyncStorage
      ),
    });
  } catch (error) {
    const firebaseError = error as {
      code?: string;
    };

    if (
      firebaseError.code ===
      "auth/already-initialized"
    ) {
      return getAuth(app);
    }

    throw error;
  }
}

export const auth = createAuth();

if (local && !auth.emulatorConfig) connectAuthEmulator(auth, local.authUrl);

export default app;