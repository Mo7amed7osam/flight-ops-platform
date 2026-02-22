import React, { useCallback, useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { EmptyState } from "../../components/EmptyState";
import { GlassCard } from "../../components/GlassCard";
import { HeaderBar } from "../../components/HeaderBar";
import { RoleBadge } from "../../components/RoleBadge";
import { Screen } from "../../components/Screen";
import { useLanguage } from "../../context/LanguageContext";
import { fetchPerformanceReport } from "../../services/api";
import type { PerformanceReport } from "../../types/domain";
import { useTheme } from "../../context/ThemeContext";

export function ReportsScreen() {
  const { colors } = useTheme();
  const { t } = useLanguage();
  const [report, setReport] = useState<PerformanceReport | null>(null);

  const load = useCallback(async () => {
    const data = await fetchPerformanceReport();
    setReport(data);
  }, []);

  useEffect(() => {
    load().catch(() => undefined);
  }, [load]);

  return (
    <Screen>
      <HeaderBar title={t("Performance Reports")} />
      <RoleBadge role="SUPERVISOR" />

      {!report ? <EmptyState title={t("No report data")} subtitle={t("Try again after requests start flowing.")} /> : null}

      {report ? (
        <>
          <View style={styles.metricGrid}>
            <Metric title={t("Requests")} value={String(report.totals)} />
            <Metric title={t("Completed")} value={String(report.completed)} />
            <Metric title={t("Completion")} value={`${report.completionRate}%`} />
            <Metric title={t("On-Time")} value={`${report.onTimePerformance}%`} />
            <Metric title={t("Complaints")} value={String(report.complaintCount)} />
          </View>

          <GlassCard>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>{t("By Function")}</Text>
            {report.byFunction.length === 0 ? (
              <Text style={{ color: colors.subtext, fontSize: 12, marginTop: 8 }}>{t("No function data yet.")}</Text>
            ) : (
              report.byFunction.map((item) => (
                <View key={item._id} style={styles.row}>
                  <Text style={{ color: colors.text, fontSize: 13, fontWeight: "600" }}>{t(item._id)}</Text>
                  <Text style={{ color: colors.subtext, fontSize: 12 }}>
                    {item.completed}/{item.requests} {t("completed")}
                  </Text>
                </View>
              ))
            )}
          </GlassCard>
        </>
      ) : null}
    </Screen>
  );
}

function Metric({ title, value }: { title: string; value: string }) {
  const { colors } = useTheme();

  return (
    <GlassCard style={styles.metricCard}>
      <Text style={[styles.metricValue, { color: colors.text }]}>{value}</Text>
      <Text style={[styles.metricTitle, { color: colors.subtext }]}>{title}</Text>
    </GlassCard>
  );
}

const styles = StyleSheet.create({
  metricGrid: {
    gap: 8,
  },
  metricCard: {
    paddingVertical: 12,
  },
  metricValue: {
    fontSize: 22,
    fontWeight: "800",
  },
  metricTitle: {
    marginTop: 4,
    fontSize: 12,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: "700",
  },
  row: {
    marginTop: 10,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
});
