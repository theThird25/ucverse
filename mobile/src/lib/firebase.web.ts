import { initializeApp } from "firebase/app";
import { connectAuthEmulator, getAuth } from "firebase/auth";
import { FIREBASE_CONFIG, local } from "@/lib/config";

// Expo web uses browser persistence. Native persistence belongs in firebase.ts.
const app = local
  ? initializeApp(local.firebase, local.firebase.projectId)
  : initializeApp(FIREBASE_CONFIG);

export const auth = getAuth(app);
if (local && !auth.emulatorConfig) connectAuthEmulator(auth, local.authUrl);

export default app;
