import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import { useTheme } from "../context/ThemeContext";

export function HeaderBar({ title }: { title: string }) {
  const { colors, mode, toggleTheme } = useTheme();
  const { logout } = useAuth();
  const { t } = useLanguage();

  return (
    <View style={styles.row}>
      <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
      <View style={styles.actions}>
        <Pressable style={[styles.actionBtn, { borderColor: colors.border }]} onPress={toggleTheme}>
          <Text style={{ color: colors.text }}>{mode === "dark" ? t("Light") : t("Dark")}</Text>
        </Pressable>
        <Pressable style={[styles.actionBtn, { borderColor: colors.border }]} onPress={() => logout()}>
          <Text style={{ color: colors.text }}>{t("Logout")}</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    marginTop: 6,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 10,
  },
  title: {
    fontSize: 24,
    fontWeight: "800",
    letterSpacing: -0.4,
  },
  actions: {
    flexDirection: "row",
    gap: 8,
  },
  actionBtn: {
    minHeight: 36,
    minWidth: 56,
    borderWidth: 1,
    borderRadius: 11,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 10,
  },
});
