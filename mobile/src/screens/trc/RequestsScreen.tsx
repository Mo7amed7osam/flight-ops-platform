import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Alert, Pressable, StyleSheet, Text, View } from "react-native";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { AppButton } from "../../components/AppButton";
import { AppInput } from "../../components/AppInput";
import { EmptyState } from "../../components/EmptyState";
import { GlassCard } from "../../components/GlassCard";
import { HeaderBar } from "../../components/HeaderBar";
import { RoleBadge } from "../../components/RoleBadge";
import { Screen } from "../../components/Screen";
import { StatusBadge } from "../../components/StatusBadge";
import { SERVICE_FUNCTION_OPTIONS, SERVICE_TYPE_OPTIONS } from "../../constants/operations";
import { useLanguage } from "../../context/LanguageContext";
import {
  cancelRequest,
  createRequest,
  fetchFlights,
  fetchRequests,
  repeatRequest,
  submitComplaint,
} from "../../services/api";
import type { Flight, ServiceRequest } from "../../types/domain";
import { useTheme } from "../../context/ThemeContext";
import { useRealtimeRefresh } from "../../hooks/useRealtimeRefresh";

export function RequestsScreen() {
  const { colors } = useTheme();
  const { t } = useLanguage();
  const navigation = useNavigation<any>();
  const [flights, setFlights] = useState<Flight[]>([]);
  const [requests, setRequests] = useState<ServiceRequest[]>([]);
  const [flightId, setFlightId] = useState("");
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [serviceType, setServiceType] = useState<(typeof SERVICE_TYPE_OPTIONS)[number]>(SERVICE_TYPE_OPTIONS[0]);
  const [serviceFunction, setServiceFunction] = useState<(typeof SERVICE_FUNCTION_OPTIONS)[number]>(SERVICE_FUNCTION_OPTIONS[0]);
  const [notes, setNotes] = useState("");

  const selectedFlight = useMemo(() => flights.find((flight) => flight._id === flightId), [flightId, flights]);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      setLoadError(null);
      const [flightList, requestList] = await Promise.all([fetchFlights(), fetchRequests()]);
      setFlights(flightList);
      setRequests(requestList);
      setFlightId((current) => {
        if (current && flightList.some((flight) => flight._id === current)) {
          return current;
        }
        return flightList[0]?._id ?? "";
      });
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : t("Unable to load flights and requests"));
    } finally {
      setLoading(false);
    }
  }, [t]);

  useEffect(() => {
    load().catch(() => undefined);
  }, [load]);

  useFocusEffect(
    useCallback(() => {
      load().catch(() => undefined);
    }, [load]),
  );

  useRealtimeRefresh(load);

  const onCreateRequest = async () => {
    if (!flightId) {
      Alert.alert(t("No flight"), t("Create or choose a flight first"));
      return;
    }

    try {
      await createRequest({ flightId, serviceType, serviceFunction, notes });
      setNotes("");
      await load();
    } catch (error) {
      Alert.alert(t("Cannot create request"), error instanceof Error ? error.message : t("Unknown error"));
    }
  };

  return (
    <Screen>
      <HeaderBar title={t("TRC Requests")} />
      <RoleBadge role="TRC" />

      <GlassCard>
        <Text style={[styles.cardTitle, { color: colors.text }]}>{t("Submit Service Request")}</Text>
        <Text style={[styles.hint, { color: colors.subtext }]}>
          {t("Selected Flight")}: {selectedFlight?.flightNo ?? t("None")}
        </Text>

        <View style={styles.flightSelector}>
          {flights.map((flight) => (
            <Text
              key={flight._id}
              style={[
                styles.flightChip,
                {
                  color: flight._id === flightId ? colors.primary : colors.subtext,
                  borderColor: flight._id === flightId ? colors.primary : colors.border,
                },
              ]}
              onPress={() => setFlightId(flight._id)}
            >
              {flight.flightNo}
            </Text>
          ))}
          {loading ? <Text style={[styles.hint, { color: colors.subtext }]}>{t("Loading flights...")}</Text> : null}
          {!loading && loadError ? <Text style={[styles.errorText, { color: colors.danger }]}>{loadError}</Text> : null}
          {!loading && !loadError && flights.length === 0 ? (
            <View style={styles.emptyFlightWrap}>
              <Text style={[styles.hint, { color: colors.subtext }]}>{t("No flights found for this TRC account.")}</Text>
              <AppButton label={t("Go to Flights screen")} variant="soft" onPress={() => navigation.navigate(t("Flights"))} />
            </View>
          ) : null}
        </View>

        <View style={styles.form}>
          <View style={styles.section}>
            <Text style={[styles.label, { color: colors.subtext }]}>{t("Service Type")}</Text>
            <View style={styles.chipsRow}>
              {SERVICE_TYPE_OPTIONS.map((option) => {
                const selected = option === serviceType;
                return (
                  <Pressable
                    key={option}
                    onPress={() => setServiceType(option)}
                    style={[
                      styles.choiceChip,
                      {
                        borderColor: selected ? colors.primary : colors.border,
                        backgroundColor: selected ? colors.inputBg : colors.card,
                      },
                    ]}
                  >
                    <Text style={[styles.choiceChipText, { color: selected ? colors.primary : colors.text }]}>{t(option)}</Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          <View style={styles.section}>
            <Text style={[styles.label, { color: colors.subtext }]}>{t("Service Function")}</Text>
            <View style={styles.chipsRow}>
              {SERVICE_FUNCTION_OPTIONS.map((option) => {
                const selected = option === serviceFunction;
                return (
                  <Pressable
                    key={option}
                    onPress={() => setServiceFunction(option)}
                    style={[
                      styles.choiceChip,
                      {
                        borderColor: selected ? colors.primary : colors.border,
                        backgroundColor: selected ? colors.inputBg : colors.card,
                      },
                    ]}
                  >
                    <Text style={[styles.choiceChipText, { color: selected ? colors.primary : colors.text }]}>{t(option)}</Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          <AppInput label={t("Notes")} value={notes} onChangeText={setNotes} placeholder={t("Optional")} />
          <AppButton label={t("Submit Request")} onPress={onCreateRequest} disabled={loading || flights.length === 0} />
        </View>
      </GlassCard>

      {requests.length === 0 ? <EmptyState title={t("No requests yet")} subtitle={t("Service requests will show here.")} /> : null}

      {requests.map((request) => (
        <GlassCard key={request._id}>
          <View style={styles.requestHead}>
            <Text style={[styles.requestTitle, { color: colors.text }]}>{request.serviceType}</Text>
            <StatusBadge status={request.status} />
          </View>
          <Text style={[styles.hint, { color: colors.subtext }]}>
            {t("Attempt")} #{request.attemptNo}
          </Text>

          <View style={styles.actions}>
            <AppButton
              label={t("Repeat")}
              variant="soft"
              onPress={() =>
                repeatRequest(request._id)
                  .then(() => load())
                  .catch((error) => Alert.alert(t("Cannot repeat"), error instanceof Error ? error.message : t("Error")))
              }
            />
            <AppButton
              label={t("Cancel Pending")}
              variant="danger"
              onPress={() =>
                cancelRequest(request._id)
                  .then(() => load())
                  .catch((error) => Alert.alert(t("Cannot cancel"), error instanceof Error ? error.message : t("Error")))
              }
            />
            <AppButton
              label={t("Complaint")}
              variant="soft"
              onPress={() =>
                submitComplaint(request._id, t("Service quality issue"))
                  .then(() => Alert.alert(t("Complaint submitted")))
                  .catch((error) => Alert.alert(t("Cannot submit complaint"), error instanceof Error ? error.message : t("Error")))
              }
            />
          </View>
        </GlassCard>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  cardTitle: {
    fontSize: 15,
    fontWeight: "700",
  },
  hint: {
    marginTop: 5,
    fontSize: 12,
  },
  flightSelector: {
    marginTop: 10,
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  flightChip: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
    fontSize: 12,
    fontWeight: "700",
  },
  form: {
    marginTop: 10,
    gap: 8,
  },
  section: {
    gap: 6,
  },
  label: {
    fontSize: 12,
    fontWeight: "600",
  },
  chipsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  choiceChip: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  choiceChipText: {
    fontSize: 12,
    fontWeight: "700",
  },
  requestHead: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  requestTitle: {
    fontSize: 14,
    fontWeight: "700",
  },
  actions: {
    marginTop: 10,
    gap: 8,
  },
  emptyFlightWrap: {
    marginTop: 8,
    gap: 8,
  },
  errorText: {
    marginTop: 6,
    fontSize: 12,
    fontWeight: "600",
  },
});
