import React, { useCallback, useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { AppButton } from "../../components/AppButton";
import { EmptyState } from "../../components/EmptyState";
import { GlassCard } from "../../components/GlassCard";
import { HeaderBar } from "../../components/HeaderBar";
import { Screen } from "../../components/Screen";
import { useLanguage } from "../../context/LanguageContext";
import { fetchNotifications, markNotificationRead } from "../../services/api";
import type { AppNotification } from "../../types/domain";
import { useTheme } from "../../context/ThemeContext";
import { useRealtimeRefresh } from "../../hooks/useRealtimeRefresh";

export function NotificationsScreen() {
  const { colors } = useTheme();
  const { t } = useLanguage();
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const list = await fetchNotifications();
      setNotifications(list);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load().catch(() => undefined);
  }, [load]);

  useRealtimeRefresh(load);

  return (
    <Screen>
      <HeaderBar title={t("Notifications")} />
      <AppButton label={loading ? t("Refreshing...") : t("Refresh")} variant="soft" onPress={() => load()} loading={loading} />
      <View style={styles.content}>
        {notifications.length === 0 ? <EmptyState title={t("No notifications")} subtitle={t("Updates will appear here.")} /> : null}

        {notifications.map((item) => (
          <GlassCard key={item._id}>
            <Text style={[styles.title, { color: colors.text }]}>{t(item.title)}</Text>
            <Text style={[styles.message, { color: colors.subtext }]}>{t(item.message)}</Text>
            <Text
              style={[styles.readToggle, { color: item.read ? colors.subtext : colors.primary }]}
              onPress={() => markNotificationRead(item._id).then(() => load())}
            >
              {item.read ? t("Read") : t("Mark as read")}
            </Text>
          </GlassCard>
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: 10,
  },
  title: {
    fontSize: 14,
    fontWeight: "700",
  },
  message: {
    marginTop: 4,
    fontSize: 12,
    lineHeight: 18,
  },
  readToggle: {
    marginTop: 8,
    fontSize: 12,
    fontWeight: "700",
  },
});
