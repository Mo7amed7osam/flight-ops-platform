import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { ROLE_META } from "../constants/roles";
import { useLanguage } from "../context/LanguageContext";
import type { UserRole } from "../types/domain";

export function RoleBadge({ role }: { role: UserRole }) {
  const roleMeta = ROLE_META[role];
  const { t } = useLanguage();

  return (
    <View style={[styles.badge, { backgroundColor: roleMeta.softTint }]}> 
      <Text style={[styles.label, { color: roleMeta.tint }]}>{t(roleMeta.label)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: "flex-start",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  label: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.2,
  },
});
