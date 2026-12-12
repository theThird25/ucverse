import {
    createUserWithEmailAndPassword,
    reload,
    sendEmailVerification,
    sendPasswordResetEmail,
    signInWithEmailAndPassword,
    signOut,
    type User,
} from "firebase/auth";

import { auth } from "@/lib/firebase";

import type {
    AuthUser,
    LoginCredentials,
    RegisterCredentials,
} from "@/types/auth.types";

export const authService = {
  async login(
    credentials: LoginCredentials
  ): Promise<User> {
    const result =
      await signInWithEmailAndPassword(
        auth,
        credentials.email.trim(),
        credentials.password
      );

    const token =
      await result.user.getIdTokenResult(true);

    if (token.claims.admin === true) {
      await signOut(auth);

      throw new Error(
        "Administrator accounts must use the UCverse website."
      );
    }

    return result.user;
  },

  async register(
    credentials: RegisterCredentials
  ): Promise<User> {
    const result =
      await createUserWithEmailAndPassword(
        auth,
        credentials.email.trim(),
        credentials.password
      );

    return result.user;
  },

  async getCurrentUser(
    user: User
  ): Promise<AuthUser> {
    const token =
      await user.getIdTokenResult();

    return {
      uid: user.uid,
      email: user.email ?? "",
      name:
        user.displayName ??
        user.email?.split("@")[0] ??
        "Customer",

      emailVerified: user.emailVerified,

      role:
        token.claims.admin === true
          ? "ADMIN"
          : "CUSTOMER",
    };
  },

  async sendVerification(): Promise<void> {
    const user = auth.currentUser;

    if (!user) {
      throw new Error(
        "Please sign in first."
      );
    }

    await sendEmailVerification(user);
  },

  async refreshUser(): Promise<AuthUser> {
    const user = auth.currentUser;

    if (!user) {
      throw new Error(
        "Please sign in first."
      );
    }

    await reload(user);

    await user.getIdToken(true);

    return this.getCurrentUser(user);
  },

  async resetPassword(
    email: string
  ): Promise<void> {
    await sendPasswordResetEmail(
      auth,
      email.trim()
    );
  },

  async logout(): Promise<void> {
    await signOut(auth);
  },
};

export function getAuthErrorMessage(
  error: unknown
): string {
  const firebaseError = error as {
    code?: string;
    message?: string;
  };

  switch (firebaseError.code) {
    case "auth/invalid-email":
      return "Enter a valid email address.";

    case "auth/invalid-credential":
    case "auth/user-not-found":
    case "auth/wrong-password":
      return "Incorrect email or password.";

    case "auth/email-already-in-use":
      return "This email is already registered.";

    case "auth/weak-password":
      return "Choose a stronger password.";

    case "auth/user-disabled":
      return "This account has been disabled.";

    case "auth/too-many-requests":
      return "Too many attempts. Please try again later.";

    case "auth/network-request-failed":
      return "Network connection failed. Please try again.";

    default:
      return (
        firebaseError.message ??
        "Authentication failed."
      );
  }
}