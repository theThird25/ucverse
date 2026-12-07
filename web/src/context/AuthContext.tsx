import {
  createContext,
  useEffect,
  useState,
} from "react";

import type { ReactNode } from "react";

import { onIdTokenChanged } from "firebase/auth";

import { auth } from "@/lib/firebase";
import { authService } from "@/services/auth.service";

import type { AuthUser } from "@/types/auth.types";

interface AuthContextValue {
  user: AuthUser | null;
  loading: boolean;
  error: string | null;
  logout: () => Promise<void>;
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

  const [loading, setLoading] = useState(true);

  const [error, setError] =
    useState<string | null>(null);

  useEffect(() => {
    let active = true;
    let revision = 0;

    const unsubscribe = onIdTokenChanged(
      auth,
      async (firebaseUser) => {
        const currentRevision = ++revision;

        setLoading(true);
        setError(null);

        try {
          if (!firebaseUser) {
            setUser(null);
            return;
          }

          const role =
            await authService.getRole(firebaseUser);

          if (
            !active ||
            currentRevision !== revision
          ) {
            return;
          }

          setUser({
            uid: firebaseUser.uid,
            email: firebaseUser.email ?? "",
            name: firebaseUser.displayName ?? "",
            emailVerified: firebaseUser.emailVerified,
            role,
          });
        } catch {
          if (
            active &&
            currentRevision === revision
          ) {
            setUser(null);
            setError(
              "Unable to verify your session."
            );
          }
        } finally {
          if (
            active &&
            currentRevision === revision
          ) {
            setLoading(false);
          }
        }
      }
    );

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        error,
        logout: authService.logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}