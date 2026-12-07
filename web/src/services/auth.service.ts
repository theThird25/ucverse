import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  sendEmailVerification,
  setPersistence,
  browserLocalPersistence,
  browserSessionPersistence,
  updateProfile,
} from "firebase/auth";

import type { User } from "firebase/auth";

import { auth } from "@/lib/firebase";

import type {
  LoginCredentials,
  RegisterCredentials,
  UserRole,
} from "@/types/auth.types";

export const authService = {
  async login(credentials: LoginCredentials) {
    await setPersistence(
      auth,
      credentials.rememberMe
        ? browserLocalPersistence
        : browserSessionPersistence
    );

    const result = await signInWithEmailAndPassword(
      auth,
      credentials.email,
      credentials.password
    );

    return result.user;
  },

  async register(credentials: RegisterCredentials) {
    const result = await createUserWithEmailAndPassword(
      auth,
      credentials.email,
      credentials.password
    );

    await updateProfile(result.user, {
      displayName: credentials.name,
    });

    return result.user;
  },

  async logout() {
    await signOut(auth);
  },

  async resetPassword(email: string) {
    await sendPasswordResetEmail(auth, email);
  },

  async verifyEmail(user: User) {
    await sendEmailVerification(user);
  },

  async getRole(user: User): Promise<UserRole> {
    const token = await user.getIdTokenResult();

    return token.claims.admin === true
      ? "ADMIN"
      : "CUSTOMER";
  },

  async getToken() {
    return auth.currentUser?.getIdToken() ?? null;
  },
};