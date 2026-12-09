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
  type User,
} from "firebase/auth";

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

    return result.user;
  },

  async updateDisplayName(
    user: User,
    credentials: RegisterCredentials
  ) {
    const displayName = [
      credentials.firstName,
      credentials.middleName,
      credentials.lastName,
    ]
      .filter((name) => name?.trim())
      .join(" ");

    await updateProfile(user, {
      displayName,
    });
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
    const result = await user.getIdTokenResult();

    return result.claims.admin === true
      ? "ADMIN"
      : "CUSTOMER";
  },

  async getToken() {
    return auth.currentUser
      ? auth.currentUser.getIdToken()
      : null;
  },
};