import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { ActivityIndicator, View } from "react-native";
import { connectSocket, disconnectSocket } from "../services/socket";
import { clearAuth, loadAuth, saveAuth } from "../services/storage";
import { login as loginApi, register as registerApi, setAuthToken, type RegisterInput } from "../services/api";
import type { User } from "../types/domain";

type AuthState = {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (payload: RegisterInput) => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthState | undefined>(undefined);

interface PersistedAuth {
  token: string;
  user: User;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function bootstrap() {
      const raw = await loadAuth();
      if (raw) {
        const parsed = JSON.parse(raw) as PersistedAuth;
        setUser(parsed.user);
        setToken(parsed.token);
        setAuthToken(parsed.token);
        connectSocket(parsed.token);
      }
      setIsLoading(false);
    }

    bootstrap().catch(() => setIsLoading(false));
  }, []);

  const value = useMemo<AuthState>(
    () => ({
      user,
      token,
      isLoading,
      login: async (email, password) => {
        const payload = await loginApi(email.trim(), password);
        setUser(payload.user);
        setToken(payload.token);
        setAuthToken(payload.token);
        connectSocket(payload.token);
        await saveAuth(JSON.stringify({ token: payload.token, user: payload.user }));
      },
      register: async (payload) => {
        const authPayload = await registerApi(payload);
        setUser(authPayload.user);
        setToken(authPayload.token);
        setAuthToken(authPayload.token);
        connectSocket(authPayload.token);
        await saveAuth(JSON.stringify({ token: authPayload.token, user: authPayload.user }));
      },
      logout: async () => {
        setUser(null);
        setToken(null);
        setAuthToken(null);
        disconnectSocket();
        await clearAuth();
      },
    }),
    [isLoading, token, user],
  );

  if (isLoading) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthState {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
}
