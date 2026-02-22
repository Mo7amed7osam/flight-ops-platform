import React, { useCallback, useEffect, useState } from "react";
import { Alert, StyleSheet, Text } from "react-native";
import { AppButton } from "../../components/AppButton";
import { AppInput } from "../../components/AppInput";
import { EmptyState } from "../../components/EmptyState";
import { GlassCard } from "../../components/GlassCard";
import { HeaderBar } from "../../components/HeaderBar";
import { RoleBadge } from "../../components/RoleBadge";
import { Screen } from "../../components/Screen";
import { useLanguage } from "../../context/LanguageContext";
import { fetchProviderComplaints, respondToComplaint } from "../../services/api";
import type { Complaint } from "../../types/domain";
import { useTheme } from "../../context/ThemeContext";

export function ComplaintsScreen() {
  const { colors } = useTheme();
  const { t } = useLanguage();
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [response, setResponse] = useState("");

  const load = useCallback(async () => {
    const list = await fetchProviderComplaints();
    setComplaints(list);
  }, []);

  useEffect(() => {
    load().catch(() => undefined);
  }, [load]);

  const onRespond = async (complaintId: string) => {
    try {
      await respondToComplaint(complaintId, response || t("Issue addressed and resolved."));
      setResponse("");
      await load();
    } catch (error) {
      Alert.alert(t("Cannot respond"), error instanceof Error ? error.message : t("Unknown error"));
    }
  };

  return (
    <Screen>
      <HeaderBar title={t("Provider Complaints")} />
      <RoleBadge role="PROVIDER" />

      {complaints.length === 0 ? <EmptyState title={t("No complaints")} subtitle={t("Incoming complaints will appear here.")} /> : null}

      {complaints.map((complaint) => (
        <GlassCard key={complaint._id}>
          <Text style={[styles.title, { color: colors.text }]}>
            {t("Request")}: {complaint.requestId}
          </Text>
          <Text style={[styles.msg, { color: colors.subtext }]}>{complaint.message}</Text>
          <Text style={[styles.state, { color: complaint.status === "RESOLVED" ? colors.success : colors.primary }]}>
            {t(complaint.status)}
          </Text>
          {complaint.status === "OPEN" ? (
            <>
              <AppInput label={t("Response")} value={response} onChangeText={setResponse} placeholder={t("Write response...")} />
              <AppButton label={t("Send Response")} onPress={() => onRespond(complaint._id)} />
            </>
          ) : (
            <Text style={[styles.msg, { color: colors.subtext }]}>
              {t("Response")}: {complaint.response}
            </Text>
          )}
        </GlassCard>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: {
    fontSize: 14,
    fontWeight: "700",
  },
  msg: {
    marginTop: 4,
    fontSize: 12,
    lineHeight: 18,
  },
  state: {
    marginTop: 6,
    fontSize: 12,
    fontWeight: "700",
  },
});
