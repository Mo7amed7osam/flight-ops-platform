import React from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { ScrollView, StyleSheet, ViewStyle } from "react-native";
import { useLanguage } from "../context/LanguageContext";
import { useTheme } from "../context/ThemeContext";

export function Screen({ children, style, scroll = true }: { children: React.ReactNode; style?: ViewStyle; scroll?: boolean }) {
  const { colors } = useTheme();
  const { isArabic } = useLanguage();

  if (scroll) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: colors.bg }, isArabic ? styles.rtl : undefined]}>
        <ScrollView contentContainerStyle={[styles.scroll, style]}>{children}</ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bg }, isArabic ? styles.rtl : undefined, style]}>
      {children}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  scroll: {
    paddingHorizontal: 16,
    paddingBottom: 28,
    gap: 12,
  },
  rtl: {
    direction: "rtl",
  },
});
