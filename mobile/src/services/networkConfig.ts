import Constants from "expo-constants";

const DEFAULT_API_PORT = "4000";

function resolveDevHost(): string | null {
  const hostUri = Constants.expoConfig?.hostUri ?? Constants.expoGoConfig?.debuggerHost;
  if (!hostUri) {
    return null;
  }

  const host = hostUri.split(":")[0];
  if (!host || host === "localhost" || host === "127.0.0.1") {
    return null;
  }

  return host;
}

const devHost = resolveDevHost();
const fallbackApiOrigin = devHost ? `http://${devHost}:${DEFAULT_API_PORT}` : `http://localhost:${DEFAULT_API_PORT}`;

export const API_BASE_URL = process.env.EXPO_PUBLIC_API_BASE_URL ?? `${fallbackApiOrigin}/api`;
export const SOCKET_URL =
  process.env.EXPO_PUBLIC_SOCKET_URL ?? process.env.EXPO_PUBLIC_API_ORIGIN ?? fallbackApiOrigin;
