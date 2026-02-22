import React from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text } from "react-native";
import { useTheme } from "../context/ThemeContext";

export function AppButton({
  label,
  onPress,
  variant = "primary",
  loading = false,
  disabled = false,
}: {
  label: string;
  onPress: () => void;
  variant?: "primary" | "soft" | "danger";
  loading?: boolean;
  disabled?: boolean;
}) {
  const { colors } = useTheme();

  const bg =
    variant === "primary" ? colors.primary : variant === "danger" ? colors.danger : colors.inputBg;
  const textColor = variant === "soft" ? colors.text : "#FFFFFF";

  return (
    <Pressable
      onPress={onPress}
      disabled={loading || disabled}
      style={({ pressed }) => [
        styles.btn,
        { backgroundColor: bg, opacity: pressed || loading || disabled ? 0.82 : 1, borderColor: colors.border },
      ]}
    >
      {loading ? <ActivityIndicator color={textColor} /> : <Text style={[styles.label, { color: textColor }]}>{label}</Text>}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: {
    minHeight: 44,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 14,
  },
  label: {
    fontSize: 14,
    fontWeight: "700",
  },
});
