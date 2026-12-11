
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendEmailVerification,
  sendPasswordResetEmail,
  updateProfile,
  setPersistence,
  browserLocalPersistence,
  browserSessionPersistence,
  signOut,
  type User,
} from "firebase/auth";

import { auth } from "@/lib/firebase";

import type {
  LoginCredentials,
  RegisterCredentials,
  UserRole,
} from "@/types/auth.types";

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
        credentials.email,
        credentials.password
      );

    return result.user;
  },

  async register(
    credentials: RegisterCredentials
  ): Promise<User> {

    const result =
      await createUserWithEmailAndPassword(
        auth,
        credentials.email,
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

    const displayName = [
      information.firstName,
      information.middleName,
      information.lastName,
    ]
      .filter(Boolean)
      .join(" ");

    await updateProfile(user, {
      displayName,
    });
  },

  async verifyEmail(
    user: User | null = auth.currentUser
  ): Promise<void> {

    if (!user) {
      throw new Error(
        "No authenticated user found."
      );
    }

    await sendEmailVerification(user);
  },

  async resetPassword(
    email: string
  ): Promise<void> {

    await sendPasswordResetEmail(
      auth,
      email
    );
  },

  async getRole(
    user: User
  ): Promise<UserRole> {

    const tokenResult =
      await user.getIdTokenResult();

    return tokenResult.claims.admin === true
      ? "ADMIN"
      : "CUSTOMER";
  },

  async logout(): Promise<void> {

    await signOut(auth);
  },
};
