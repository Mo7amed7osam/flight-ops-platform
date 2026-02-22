import AsyncStorage from "@react-native-async-storage/async-storage";

const AUTH_KEY = "flight_ops_auth";
const THEME_KEY = "flight_ops_theme";
const LANGUAGE_KEY = "flight_ops_language";

export async function saveAuth(value: string): Promise<void> {
  await AsyncStorage.setItem(AUTH_KEY, value);
}

export async function loadAuth(): Promise<string | null> {
  return AsyncStorage.getItem(AUTH_KEY);
}

export async function clearAuth(): Promise<void> {
  await AsyncStorage.removeItem(AUTH_KEY);
}

export async function saveTheme(mode: string): Promise<void> {
  await AsyncStorage.setItem(THEME_KEY, mode);
}

export async function loadTheme(): Promise<string | null> {
  return AsyncStorage.getItem(THEME_KEY);
}

export async function saveLanguage(language: "en" | "ar"): Promise<void> {
  await AsyncStorage.setItem(LANGUAGE_KEY, language);
}

export async function loadLanguage(): Promise<string | null> {
  return AsyncStorage.getItem(LANGUAGE_KEY);
}
