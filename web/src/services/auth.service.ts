import {
  browserLocalPersistence,
  browserSessionPersistence,
  createUserWithEmailAndPassword,
  sendEmailVerification,
  sendPasswordResetEmail,
  setPersistence,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  type User,
} from "firebase/auth";

import { auth } from "@/lib/firebase";

import type {
  LoginCredentials,
  RegisterCredentials,
  UserRole,
} from "@/types/auth.types";

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

function requireAuthenticatedUser(
  user: User | null = auth.currentUser
): User {
  if (!user || auth.currentUser?.uid !== user.uid) {
    throw new Error(
      "Your session is unavailable. Please sign in again."
    );
  }

  return user;
}

export const authService = {
  async login(
    credentials: LoginCredentials
  ): Promise<User> {
    await setPersistence(
      auth,
      credentials.rememberMe
        ? browserLocalPersistence
        : browserSessionPersistence
    );

    const result =
      await signInWithEmailAndPassword(
        auth,
        normalizeEmail(credentials.email),
        credentials.password
      );

    try {
      localStorage.setItem("ucverse-admin-activity:" + result.user.uid, String(Date.now()));
    } catch { /* The admin layout can use its in-memory timer. */ }
    return result.user;
  },

  async register(
    credentials: RegisterCredentials
  ): Promise<User> {
    await setPersistence(
      auth,
      browserLocalPersistence
    );

    const result =
      await createUserWithEmailAndPassword(
        auth,
        normalizeEmail(credentials.email),
        credentials.password
      );

    return result.user;
  },

  async updateDisplayName(
    user: User,
    information: {
      firstName: string;
      middleName?: string;
      lastName: string;
    }
  ): Promise<void> {
    const currentUser =
      requireAuthenticatedUser(user);

    const displayName = [
      information.firstName,
      information.middleName,
      information.lastName,
    ]
      .map((value) => value?.trim() || "")
      .filter(Boolean)
      .join(" ");

    await updateProfile(currentUser, {
      displayName,
    });

    await currentUser.getIdToken(true);
  },

  async verifyEmail(
    user: User | null = auth.currentUser
  ): Promise<void> {
    const currentUser =
      requireAuthenticatedUser(user);

    await currentUser.reload();

    if (currentUser.emailVerified) {
      await currentUser.getIdToken(true);
      return;
    }

    await sendEmailVerification(currentUser);
  },

  async checkEmailVerification(): Promise<boolean> {
    const currentUser =
      requireAuthenticatedUser();

    await currentUser.reload();

    await currentUser.getIdToken(true);

    return currentUser.emailVerified;
  },

  async resetPassword(
    email: string
  ): Promise<void> {
    await sendPasswordResetEmail(
      auth,
      normalizeEmail(email)
    );
  },

  async getRole(
    user: User,
    forceRefresh = false
  ): Promise<UserRole> {
    const tokenResult =
      await user.getIdTokenResult(forceRefresh);

    return tokenResult.claims.admin === true
      ? "ADMIN"
      : "CUSTOMER";
  },

  async refreshSession(): Promise<User> {
    const currentUser =
      requireAuthenticatedUser();

    await currentUser.reload();

    await currentUser.getIdToken(true);

    return currentUser;
  },

  async logout(): Promise<void> {
    await signOut(auth);
  },
};