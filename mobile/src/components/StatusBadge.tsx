import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { useLanguage } from "../context/LanguageContext";
import type { RequestStatus } from "../types/domain";

const STATUS_COLORS: Record<RequestStatus, string> = {
  PENDING: "#F39C12",
  RECEIVED: "#1A73E8",
  IN_PROGRESS: "#8E44AD",
  ON_SITE: "#0B9D58",
  COMPLETED: "#2E7D32",
  CANCELLED: "#D93025",
};

export function StatusBadge({ status }: { status: RequestStatus }) {
  const { t } = useLanguage();

  return (
    <View style={[styles.badge, { backgroundColor: `${STATUS_COLORS[status]}22` }]}>
      <Text style={[styles.label, { color: STATUS_COLORS[status] }]}>{t(status)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: "flex-start",
    borderRadius: 999,
    paddingHorizontal: 9,
    paddingVertical: 4,
  },
  label: {
    fontSize: 11,
    fontWeight: "700",
  },
});
