import {
  createContext,
  useEffect,
  useState,
} from "react";

import type {
  ReactNode,
} from "react";

import {
  onIdTokenChanged,
} from "firebase/auth";

import { auth } from "@/lib/firebase";

import {
  authService,
} from "@/services/auth.service";

import {
  getAuthErrorMessage,
} from "@/lib/auth-errors";

import type {
  AuthUser,
} from "@/types/auth.types";

interface AuthContextValue {
  user: AuthUser | null;

  loading: boolean;

  error: string | null;

  logout: () => Promise<void>;

  refreshUser: () => Promise<void>;
}

export const AuthContext =
  createContext<AuthContextValue | undefined>(
    undefined
  );

export function AuthProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [user, setUser] =
    useState<AuthUser | null>(null);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState<string | null>(null);

  useEffect(() => {
    let active = true;

    let revision = 0;
    let resolvedUid: string | null = null;

    const unsubscribe = onIdTokenChanged(
      auth,

      async (firebaseUser) => {
        const currentRevision = ++revision;

        if (!active) {
          return;
        }

        setError(null);

        if (!firebaseUser) {
          resolvedUid = null;
          setUser(null);
          setLoading(false);
          return;
        }

        setUser((previous) =>
          previous?.uid === firebaseUser.uid
            ? previous
            : null
        );

        if (resolvedUid !== firebaseUser.uid) {
          resolvedUid = null;
          setLoading(true);
        }

        try {
          const role =
            await authService.getRole(
              firebaseUser
            );

          if (
            !active ||
            currentRevision !== revision ||
            auth.currentUser?.uid !==
              firebaseUser.uid
          ) {
            return;
          }

          resolvedUid = firebaseUser.uid;
          setUser({
            uid: firebaseUser.uid,

            email:
              firebaseUser.email ?? "",

            name:
              firebaseUser.displayName ?? "",

            emailVerified:
              firebaseUser.emailVerified,

            role,
          });

          setError(null);

        } catch (sessionError) {
          if (
            !active ||
            currentRevision !== revision
          ) {
            return;
          }

          resolvedUid = null;
          setUser(null);

          setError(
            getAuthErrorMessage(sessionError)
          );

        } finally {
          if (
            active &&
            currentRevision === revision
          ) {
            setLoading(false);
          }
        }
      },

      (sessionError) => {
        if (!active) {
          return;
        }

        revision += 1;
        resolvedUid = null;
        setUser(null);

        setError(
          getAuthErrorMessage(sessionError)
        );

        setLoading(false);
      }
    );

    return () => {
      active = false;

      revision += 1;

      unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (user?.role !== "ADMIN" || !user.uid) return;
    const key = "ucverse-admin-activity:" + user.uid;
    const timeout = 30 * 60 * 1000;
    let last = Date.now();
    try {
      const previous = Number(localStorage.getItem(key));
      if (previous > 0 && previous <= last) last = previous;
      else localStorage.setItem(key, String(last));
    } catch { /* Use the in-memory timestamp. */ }
    let signingOut = false;
    function check(activity = false) {
      if (signingOut || auth.currentUser?.uid !== user?.uid) return;
      const now = Date.now();
      try {
        const saved = Number(localStorage.getItem(key));
        if (saved > last && saved <= now) last = saved;
      } catch { /* Fall back to this tab's timer. */ }
      if (now - last >= timeout) {
        signingOut = true;
        void authService.logout().catch(() => {
          signingOut = false;
          setError("Session expired. Please sign out.");
        });
      } else if (activity) {
        last = now;
        try { localStorage.setItem(key, String(now)); } catch { /* Storage unavailable. */ }
      }
    }
    check();
    const active = () => check(true);
    const checkTime = () => check();
    const events = ["pointerdown", "keydown", "scroll", "touchstart"];
    events.forEach(event => window.addEventListener(event, active, true));
    document.addEventListener("visibilitychange", checkTime);
    const timer = window.setInterval(checkTime, 1000);
    return () => {
      window.clearInterval(timer);
      events.forEach(event => window.removeEventListener(event, active, true));
      document.removeEventListener("visibilitychange", checkTime);
    };
  }, [user?.uid, user?.role]);

  async function refreshUser(): Promise<void> {
    setError(null);

    try {
      await authService.refreshSession();

    } catch (sessionError) {
      setError(
        getAuthErrorMessage(sessionError)
      );

      throw sessionError;
    }
  }

  async function logout(): Promise<void> {
    setError(null);

    try {
      await authService.logout();

    } catch (sessionError) {
      setError(
        getAuthErrorMessage(sessionError)
      );

      throw sessionError;
    }
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        error,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}