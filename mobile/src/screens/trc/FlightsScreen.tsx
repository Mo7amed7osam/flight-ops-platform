import React, { useCallback, useEffect, useState } from "react";
import { Alert, Pressable, StyleSheet, Text, View } from "react-native";
import { AppButton } from "../../components/AppButton";
import { AppInput } from "../../components/AppInput";
import { EmptyState } from "../../components/EmptyState";
import { GlassCard } from "../../components/GlassCard";
import { HeaderBar } from "../../components/HeaderBar";
import { RoleBadge } from "../../components/RoleBadge";
import { Screen } from "../../components/Screen";
import { COMPANY_OPTIONS, FLIGHT_STATUS_OPTIONS, LOCATION_OPTIONS } from "../../constants/operations";
import { useLanguage } from "../../context/LanguageContext";
import { createFlight, fetchFlights } from "../../services/api";
import type { Flight } from "../../types/domain";
import { useTheme } from "../../context/ThemeContext";

interface FlightForm {
  flightNo: string;
  aircraftCode: string;
  aircraftType: string;
  origin: string;
  destination: string;
  location: (typeof LOCATION_OPTIONS)[number];
  stand: string;
  company: (typeof COMPANY_OPTIONS)[number] | "";
  status: (typeof FLIGHT_STATUS_OPTIONS)[number];
}

const initialForm: FlightForm = {
  flightNo: "",
  aircraftCode: "",
  aircraftType: "",
  origin: "",
  destination: "",
  location: LOCATION_OPTIONS[0],
  stand: "",
  company: "",
  status: FLIGHT_STATUS_OPTIONS[0],
};

export function FlightsScreen() {
  const { colors } = useTheme();
  const { t } = useLanguage();
  const [flights, setFlights] = useState<Flight[]>([]);
  const [form, setForm] = useState<FlightForm>(initialForm);
  const [submitting, setSubmitting] = useState(false);

  const loadFlights = useCallback(async () => {
    const list = await fetchFlights();
    setFlights(list);
  }, []);

  useEffect(() => {
    loadFlights().catch(() => undefined);
  }, [loadFlights]);

  const onCreateFlight = async () => {
    if (!form.company) {
      Alert.alert(t("Missing fields"), t("Please select company first."));
      return;
    }
    if (!/^[A-Z0-9]{3}$/.test(form.stand)) {
      Alert.alert(t("Missing fields"), t("Stand must be exactly 3 letters or numbers."));
      return;
    }

    try {
      setSubmitting(true);
      await createFlight(form);
      setForm(initialForm);
      await loadFlights();
      Alert.alert(t("Success"), t("Flight created"));
    } catch (error) {
      Alert.alert(t("Error"), error instanceof Error ? error.message : t("Unable to create flight"));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Screen>
      <HeaderBar title={t("TRC Flights")} />
      <RoleBadge role="TRC" />

      <GlassCard>
        <Text style={[styles.cardTitle, { color: colors.text }]}>{t("Create Flight")}</Text>
        <View style={styles.formGrid}>
          <View style={styles.section}>
            <Text style={[styles.label, { color: colors.subtext }]}>{t("Company")}</Text>
            <View style={styles.chipsRow}>
              {COMPANY_OPTIONS.map((option) => {
                const selected = option === form.company;
                return (
                  <Pressable
                    key={option}
                    onPress={() => setForm({ ...form, company: option })}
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
            <Text style={[styles.label, { color: colors.subtext }]}>{t("Operation Type")}</Text>
            <View style={styles.chipsRow}>
              {FLIGHT_STATUS_OPTIONS.map((option) => {
                const selected = option === form.status;
                return (
                  <Pressable
                    key={option}
                    onPress={() => setForm({ ...form, status: option })}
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
            <Text style={[styles.label, { color: colors.subtext }]}>{t("Location")}</Text>
            <View style={styles.chipsRow}>
              {LOCATION_OPTIONS.map((option) => {
                const selected = option === form.location;
                return (
                  <Pressable
                    key={option}
                    onPress={() => setForm({ ...form, location: option })}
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

          <AppInput
            label={t("Stand")}
            value={form.stand}
            onChangeText={(value) =>
              setForm({
                ...form,
                stand: value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 3),
              })
            }
            placeholder="A12"
          />

          <AppInput label={t("Flight No")} value={form.flightNo} onChangeText={(value) => setForm({ ...form, flightNo: value })} />
          <AppInput
            label={t("Aircraft Registration")}
            value={form.aircraftCode}
            onChangeText={(value) => setForm({ ...form, aircraftCode: value })}
          />
          <AppInput
            label={t("Aircraft Type")}
            value={form.aircraftType}
            onChangeText={(value) => setForm({ ...form, aircraftType: value })}
          />
          <AppInput label={t("Origin")} value={form.origin} onChangeText={(value) => setForm({ ...form, origin: value })} />
          <AppInput
            label={t("Destination")}
            value={form.destination}
            onChangeText={(value) => setForm({ ...form, destination: value })}
          />

          <AppButton label={t("Save Flight")} onPress={onCreateFlight} loading={submitting} disabled={!form.company} />
        </View>
      </GlassCard>

      {flights.length === 0 ? <EmptyState title={t("No flights yet")} subtitle={t("Create your first flight above.")} /> : null}

      {flights.map((flight) => (
        <GlassCard key={flight._id}>
          <Text style={[styles.flightTitle, { color: colors.text }]}>{flight.flightNo}</Text>
          <Text style={[styles.meta, { color: colors.subtext }]}>
            {flight.origin} {"->"} {flight.destination} | {t("Location")}: {t(flight.location)} | {t("Stand")}: {flight.stand}
          </Text>
          <Text style={[styles.meta, { color: colors.subtext }]}>
            {t("Aircraft Registration")}: {flight.aircraftCode} | {t("Aircraft Type")}: {flight.aircraftType}
          </Text>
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
  formGrid: {
    gap: 8,
    marginTop: 10,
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
  flightTitle: {
    fontSize: 15,
    fontWeight: "700",
  },
  meta: {
    marginTop: 4,
    fontSize: 12,
  },
});
