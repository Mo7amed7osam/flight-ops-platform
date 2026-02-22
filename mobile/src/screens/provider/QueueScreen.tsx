import React, { useCallback, useEffect, useState } from "react";
import { Alert, StyleSheet, Text, View } from "react-native";
import { AppButton } from "../../components/AppButton";
import { EmptyState } from "../../components/EmptyState";
import { GlassCard } from "../../components/GlassCard";
import { HeaderBar } from "../../components/HeaderBar";
import { RoleBadge } from "../../components/RoleBadge";
import { Screen } from "../../components/Screen";
import { StatusBadge } from "../../components/StatusBadge";
import { acknowledgeRequest, fetchProviderQueue, updateRequestStatus } from "../../services/api";
import type { ServiceRequest } from "../../types/domain";
import { useLanguage } from "../../context/LanguageContext";
import { useTheme } from "../../context/ThemeContext";
import { useRealtimeRefresh } from "../../hooks/useRealtimeRefresh";

export function QueueScreen() {
  const { colors } = useTheme();
  const { t } = useLanguage();
  const [requests, setRequests] = useState<ServiceRequest[]>([]);

  const load = useCallback(async () => {
    const queue = await fetchProviderQueue();
    setRequests(queue);
  }, []);

  useEffect(() => {
    load().catch(() => undefined);
  }, [load]);

  useRealtimeRefresh(load);

  const safeAction = async (fn: () => Promise<unknown>) => {
    try {
      await fn();
      await load();
    } catch (error) {
      Alert.alert(t("Action failed"), error instanceof Error ? error.message : t("Unknown error"));
    }
  };

  return (
    <Screen>
      <HeaderBar title={t("Provider Queue")} />
      <RoleBadge role="PROVIDER" />

      {requests.length === 0 ? <EmptyState title={t("Queue is clear")} subtitle={t("Incoming requests will appear in real time.")} /> : null}

      {requests.map((request) => (
        <GlassCard key={request._id}>
          <View style={styles.head}>
            <Text style={[styles.title, { color: colors.text }]}>{request.serviceType}</Text>
            <StatusBadge status={request.status} />
          </View>
          <Text style={[styles.meta, { color: colors.subtext }]}>
            {t("Function")}: {t(request.serviceFunction)}
          </Text>
          <Text style={[styles.meta, { color: colors.subtext }]}>
            {t("Location")}: {t(request.location)}
          </Text>

          <View style={styles.actions}>
            <AppButton label={t("Acknowledge")} variant="soft" onPress={() => safeAction(() => acknowledgeRequest(request._id))} />
            <AppButton
              label={t("Start")}
              variant="primary"
              onPress={() => safeAction(() => updateRequestStatus(request._id, "IN_PROGRESS"))}
            />
            <AppButton
              label={t("On-site")}
              variant="soft"
              onPress={() => safeAction(() => updateRequestStatus(request._id, "ON_SITE"))}
            />
            <AppButton
              label={t("Complete")}
              variant="primary"
              onPress={() => safeAction(() => updateRequestStatus(request._id, "COMPLETED"))}
            />
          </View>
        </GlassCard>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  head: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  title: {
    fontSize: 15,
    fontWeight: "700",
  },
  meta: {
    marginTop: 4,
    fontSize: 12,
  },
  actions: {
    marginTop: 10,
    gap: 8,
  },
});
