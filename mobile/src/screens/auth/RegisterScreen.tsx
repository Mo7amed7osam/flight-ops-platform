import React, { useMemo, useState } from "react";
import { Alert, Pressable, StyleSheet, Text, View } from "react-native";
import { AppButton } from "../../components/AppButton";
import { AppInput } from "../../components/AppInput";
import { GlassCard } from "../../components/GlassCard";
import { Screen } from "../../components/Screen";
import { SectionTitle } from "../../components/SectionTitle";
import { COMPANY_OPTIONS, LOCATION_OPTIONS, SERVICE_FUNCTION_OPTIONS } from "../../constants/operations";
import { ROLE_META } from "../../constants/roles";
import { useAuth } from "../../context/AuthContext";
import { useLanguage } from "../../context/LanguageContext";
import { useTheme } from "../../context/ThemeContext";
import type { RegisterInput } from "../../services/api";
import type { UserRole } from "../../types/domain";

const ROLE_OPTIONS: UserRole[] = ["TRC", "PROVIDER", "SUPERVISOR"];
const SUPERVISOR_LEVEL_OPTIONS: Array<"LOCATION" | "FUNCTION" | "COMPANY" | "GLOBAL"> = [
  "LOCATION",
  "FUNCTION",
  "COMPANY",
  "GLOBAL",
];

function buildScopePayload(level: "LOCATION" | "FUNCTION" | "COMPANY" | "GLOBAL", values: string[]) {
  const scope = {
    locations: [] as string[],
    functions: [] as string[],
    companies: [] as string[],
  };

  if (level === "LOCATION") scope.locations = values;
  if (level === "FUNCTION") scope.functions = values;
  if (level === "COMPANY") scope.companies = values;

  return scope;
}

export function RegisterScreen({ onGoToLogin }: { onGoToLogin: () => void }) {
  const { colors } = useTheme();
  const { t } = useLanguage();
  const { register } = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<UserRole>("TRC");
  const [location, setLocation] = useState<(typeof LOCATION_OPTIONS)[number]>(LOCATION_OPTIONS[0]);
  const [company, setCompany] = useState<(typeof COMPANY_OPTIONS)[number]>(COMPANY_OPTIONS[0]);
  const [serviceFunction, setServiceFunction] = useState<(typeof SERVICE_FUNCTION_OPTIONS)[number]>(
    SERVICE_FUNCTION_OPTIONS[0],
  );
  const [supervisorLevel, setSupervisorLevel] = useState<"LOCATION" | "FUNCTION" | "COMPANY" | "GLOBAL">("LOCATION");
  const [supervisorScopeSelections, setSupervisorScopeSelections] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  const supervisorScopeOptions = useMemo(() => {
    if (supervisorLevel === "LOCATION") return [...LOCATION_OPTIONS];
    if (supervisorLevel === "FUNCTION") return [...SERVICE_FUNCTION_OPTIONS];
    if (supervisorLevel === "COMPANY") return [...COMPANY_OPTIONS];
    return [] as string[];
  }, [supervisorLevel]);

  const toggleSupervisorScope = (value: string) => {
    setSupervisorScopeSelections((current) =>
      current.includes(value) ? current.filter((item) => item !== value) : [...current, value],
    );
  };

  const onRegister = async () => {
    const safeName = name.trim();
    const safeEmail = email.trim().toLowerCase();
    const safePassword = password.trim();

    if (!safeName || !safeEmail || !safePassword) {
      Alert.alert(t("Missing fields"), t("Name, email, and password are required."));
      return;
    }

    if (safePassword.length < 6) {
      Alert.alert(t("Weak password"), t("Password must be at least 6 characters."));
      return;
    }

    const payload: RegisterInput = {
      name: safeName,
      email: safeEmail,
      password: safePassword,
      role,
    };

    if (role === "TRC" || role === "PROVIDER") {
      payload.location = location;
      payload.company = company;
    }

    if (role === "PROVIDER") {
      payload.serviceFunction = serviceFunction;
    }

    if (role === "SUPERVISOR") {
      payload.supervisorLevel = supervisorLevel;

      if (supervisorLevel !== "GLOBAL") {
        if (!supervisorScopeSelections.length) {
          Alert.alert(t("Missing fields"), t("Select at least one scope value."));
          return;
        }
        payload.supervisorScope = buildScopePayload(supervisorLevel, supervisorScopeSelections);
      }
    }

    try {
      setLoading(true);
      await register(payload);
    } catch (error) {
      const message = error instanceof Error ? error.message : t("Unable to create account");
      Alert.alert(t("Registration failed"), message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen>
      <SectionTitle title={t("Create Account")} subtitle={t("Use guided choices to avoid mismatched data.")} />

      <GlassCard>
        <View style={styles.form}>
          <AppInput label={t("Full Name")} value={name} onChangeText={setName} placeholder="mohamed" />
          <AppInput label={t("Email")} value={email} onChangeText={setEmail} placeholder="mohamed@company.com" />
          <AppInput
            label={t("Password")}
            value={password}
            onChangeText={setPassword}
            placeholder={t("At least 6 characters")}
            secureTextEntry
          />

          <View style={styles.section}>
            <Text style={[styles.label, { color: colors.subtext }]}>{t("Role")}</Text>
            <View style={styles.rowWrap}>
              {ROLE_OPTIONS.map((option) => {
                const selected = option === role;
                return (
                  <Pressable
                    key={option}
                    onPress={() => setRole(option)}
                    style={[
                      styles.chip,
                      {
                        borderColor: selected ? ROLE_META[option].tint : colors.border,
                        backgroundColor: selected ? ROLE_META[option].softTint : colors.card,
                      },
                    ]}
                  >
                    <Text style={[styles.chipText, { color: selected ? ROLE_META[option].tint : colors.text }]}>
                      {t(ROLE_META[option].label)}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          {(role === "TRC" || role === "PROVIDER") && (
            <>
              <View style={styles.section}>
                <Text style={[styles.label, { color: colors.subtext }]}>{t("Location")}</Text>
                <View style={styles.rowWrap}>
                  {LOCATION_OPTIONS.map((option) => {
                    const selected = option === location;
                    return (
                      <Pressable
                        key={option}
                        onPress={() => setLocation(option)}
                        style={[
                          styles.chip,
                          {
                            borderColor: selected ? colors.primary : colors.border,
                            backgroundColor: selected ? colors.inputBg : colors.card,
                          },
                        ]}
                      >
                        <Text style={[styles.chipText, { color: selected ? colors.primary : colors.text }]}>{t(option)}</Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>

              <View style={styles.section}>
                <Text style={[styles.label, { color: colors.subtext }]}>{t("Company")}</Text>
                <View style={styles.rowWrap}>
                  {COMPANY_OPTIONS.map((option) => {
                    const selected = option === company;
                    return (
                      <Pressable
                        key={option}
                        onPress={() => setCompany(option)}
                        style={[
                          styles.chip,
                          {
                            borderColor: selected ? colors.primary : colors.border,
                            backgroundColor: selected ? colors.inputBg : colors.card,
                          },
                        ]}
                      >
                        <Text style={[styles.chipText, { color: selected ? colors.primary : colors.text }]}>{t(option)}</Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            </>
          )}

          {role === "PROVIDER" && (
            <View style={styles.section}>
              <Text style={[styles.label, { color: colors.subtext }]}>{t("Service Function")}</Text>
              <View style={styles.rowWrap}>
                {SERVICE_FUNCTION_OPTIONS.map((option) => {
                  const selected = option === serviceFunction;
                  return (
                    <Pressable
                      key={option}
                      onPress={() => setServiceFunction(option)}
                      style={[
                        styles.chip,
                        {
                          borderColor: selected ? colors.primary : colors.border,
                          backgroundColor: selected ? colors.inputBg : colors.card,
                        },
                      ]}
                    >
                      <Text style={[styles.chipText, { color: selected ? colors.primary : colors.text }]}>{t(option)}</Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          )}

          {role === "SUPERVISOR" && (
            <View style={styles.section}>
              <Text style={[styles.label, { color: colors.subtext }]}>{t("Supervisor Level")}</Text>
              <View style={styles.rowWrap}>
                {SUPERVISOR_LEVEL_OPTIONS.map((level) => {
                  const selected = level === supervisorLevel;
                  return (
                    <Pressable
                      key={level}
                      onPress={() => {
                        setSupervisorLevel(level);
                        setSupervisorScopeSelections([]);
                      }}
                      style={[
                        styles.chip,
                        {
                          borderColor: selected ? colors.primary : colors.border,
                          backgroundColor: selected ? colors.inputBg : colors.card,
                        },
                        ]}
                      >
                        <Text style={[styles.chipText, { color: selected ? colors.primary : colors.text }]}>{t(level)}</Text>
                      </Pressable>
                    );
                  })}
              </View>

              {supervisorLevel !== "GLOBAL" && (
                <>
                  <Text style={[styles.label, { color: colors.subtext }]}>{t("Scope")}</Text>
                  <View style={styles.rowWrap}>
                    {supervisorScopeOptions.map((option) => {
                      const selected = supervisorScopeSelections.includes(option);
                      return (
                        <Pressable
                          key={option}
                          onPress={() => toggleSupervisorScope(option)}
                          style={[
                            styles.chip,
                            {
                              borderColor: selected ? colors.primary : colors.border,
                              backgroundColor: selected ? colors.inputBg : colors.card,
                            },
                          ]}
                        >
                          <Text style={[styles.chipText, { color: selected ? colors.primary : colors.text }]}>{t(option)}</Text>
                        </Pressable>
                      );
                    })}
                  </View>
                </>
              )}
            </View>
          )}

          <AppButton label={t("Create Account")} onPress={onRegister} loading={loading} />
          <AppButton label={t("Already have an account? Login")} variant="soft" onPress={onGoToLogin} disabled={loading} />
        </View>
      </GlassCard>
    </Screen>
  );
}

const styles = StyleSheet.create({
  form: {
    gap: 10,
  },
  section: {
    gap: 8,
  },
  label: {
    fontSize: 12,
    fontWeight: "600",
  },
  rowWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  chip: {
    borderWidth: 1,
    borderRadius: 12,
    paddingVertical: 8,
    paddingHorizontal: 10,
  },
  chipText: {
    fontSize: 12,
    fontWeight: "700",
  },
});
