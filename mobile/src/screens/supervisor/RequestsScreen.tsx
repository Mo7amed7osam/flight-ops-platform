import React, { useCallback, useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { EmptyState } from "../../components/EmptyState";
import { GlassCard } from "../../components/GlassCard";
import { HeaderBar } from "../../components/HeaderBar";
import { RoleBadge } from "../../components/RoleBadge";
import { Screen } from "../../components/Screen";
import { StatusBadge } from "../../components/StatusBadge";
import { useLanguage } from "../../context/LanguageContext";
import { fetchSupervisorRequests } from "../../services/api";
import type { ServiceRequest } from "../../types/domain";
import { useTheme } from "../../context/ThemeContext";
import { useRealtimeRefresh } from "../../hooks/useRealtimeRefresh";

export function SupervisorRequestsScreen() {
  const { colors } = useTheme();
  const { t } = useLanguage();
  const [requests, setRequests] = useState<ServiceRequest[]>([]);

  const load = useCallback(async () => {
    const list = await fetchSupervisorRequests();
    setRequests(list);
  }, []);

  useEffect(() => {
    load().catch(() => undefined);
  }, [load]);

  useRealtimeRefresh(load);

  return (
    <Screen>
      <HeaderBar title={t("Supervisor Scope")} />
      <RoleBadge role="SUPERVISOR" />

      {requests.length === 0 ? (
        <EmptyState title={t("No requests in your scope")} subtitle={t("This dashboard is auto-filtered by your level and ownership.")} />
      ) : null}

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
          <Text style={[styles.meta, { color: colors.subtext }]}>
            {t("Company")}: {t(request.company)}
          </Text>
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
});
