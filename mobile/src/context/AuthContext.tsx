import {
    createContext,
    useEffect,
    useRef,
    useState,
    type ReactNode,
} from "react";

import {
    onIdTokenChanged,
    signOut,
} from "firebase/auth";

import {
    auth,
} from "@/lib/firebase";

import {
    authService,
} from "@/services/auth.service";

import type {
    AuthUser,
    LoginCredentials,
    RegisterCredentials,
} from "@/types/auth.types";

interface AuthContextType {
  user: AuthUser | null;
  loading: boolean;
  error: string;

  login: (
    credentials: LoginCredentials
  ) => Promise<void>;

  register: (
    credentials: RegisterCredentials
  ) => Promise<void>;

  logout: () => Promise<void>;

  refreshUser: () => Promise<AuthUser>;

  sendVerification: () => Promise<void>;

  resetPassword: (
    email: string
  ) => Promise<void>;
}

export const AuthContext =
  createContext<AuthContextType | undefined>(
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
    useState("");

  const revision = useRef(0);

  useEffect(() => {
    const unsubscribe =
      onIdTokenChanged(
        auth,
        async (firebaseUser) => {
          const currentRevision =
            ++revision.current;

          if (!firebaseUser) {
            setUser(null);
            setLoading(false);
            return;
          }

          setUser(previous => previous?.uid === firebaseUser.uid ? previous : null);
          try {
            const currentUser =
              await authService.getCurrentUser(
                firebaseUser
              );

            if (
              currentRevision !== revision.current || auth.currentUser !== firebaseUser
            ) {
              return;
            }

            if (
              currentUser.role === "ADMIN"
            ) {
              setUser(null);

              setError(
                "Administrator accounts must use the website."
              );

              await signOut(auth);

              return;
            }

            setUser(currentUser);

            setError("");
          } catch {
            if (
              currentRevision ===
              revision.current
            ) {
              setUser(null);

              setError(
                "Unable to restore your session."
              );
            }
          } finally {
            if (
              currentRevision ===
              revision.current
            ) {
              setLoading(false);
            }
          }
        }
      );

    return () => {
      revision.current++;
      unsubscribe();
    };
  }, []);

  async function login(
    credentials: LoginCredentials
  ) {
    setError("");

    await authService.login(
      credentials
    );
  }

  async function register(
    credentials: RegisterCredentials
  ) {
    setError("");

    await authService.register(
      credentials
    );
  }

  async function logout() {
    await authService.logout();
    if (auth.currentUser) return;
    setUser(null);

    setError("");
  }

  async function refreshUser() {
    const updatedUser =
      await authService.refreshUser();

    if (updatedUser.uid !== auth.currentUser?.uid) {
      throw new Error("Your session changed. Please retry.");
    }
    if (updatedUser.role === "ADMIN") {
      await logout();

      throw new Error(
        "Administrator access is not available on mobile."
      );
    }

    setUser(updatedUser);

    return updatedUser;
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        error,
        login,
        register,
        logout,
        refreshUser,

        sendVerification:
          authService.sendVerification,

        resetPassword:
          authService.resetPassword,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}