import React, { useMemo, useState } from "react";
import { Alert, StyleSheet, Text, View } from "react-native";
import { AppButton } from "../../components/AppButton";
import { AppInput } from "../../components/AppInput";
import { GlassCard } from "../../components/GlassCard";
import { Screen } from "../../components/Screen";
import { SectionTitle } from "../../components/SectionTitle";
import { ROLE_META } from "../../constants/roles";
import { useAuth } from "../../context/AuthContext";
import { useLanguage } from "../../context/LanguageContext";
import { useTheme } from "../../context/ThemeContext";

export function LoginScreen({ onGoToRegister }: { onGoToRegister: () => void }) {
  const { colors } = useTheme();
  const { t } = useLanguage();
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const roleHints = useMemo(() => Object.values(ROLE_META), []);

  const onLogin = async () => {
    try {
      setLoading(true);
      await login(email, password);
    } catch (error) {
      const message = error instanceof Error ? error.message : t("Unable to login");
      Alert.alert(t("Login failed"), message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen>
      <SectionTitle
        title={t("Flight Operations")}
        subtitle={t("Minimal and role-aware access for TRC, service providers, and supervisors.")}
      />

      <GlassCard>
        <Text style={[styles.welcome, { color: colors.text }]}>{t("Welcome back")}</Text>
        <Text style={[styles.sub, { color: colors.subtext }]}>{t("Sign in and get routed to your operational dashboard.")}</Text>

        <View style={styles.form}>
          <AppInput label={t("Email")} value={email} onChangeText={setEmail} placeholder="mohamed@company.com" />
          <AppInput
            label={t("Password")}
            value={password}
            onChangeText={setPassword}
            placeholder={t("Enter password")}
            secureTextEntry
          />
          <AppButton label={t("Login")} onPress={onLogin} loading={loading} />
          <AppButton
            label={t("Create a new account")}
            variant="soft"
            onPress={onGoToRegister}
            disabled={loading}
          />
        </View>
      </GlassCard>

      <View style={styles.hints}>
        {roleHints.map((role) => (
          <GlassCard key={role.label} style={styles.hintCard}>
            <Text style={[styles.roleName, { color: role.tint }]}>{t(role.label)}</Text>
            <Text style={[styles.roleDesc, { color: colors.subtext }]}>{t(role.description)}</Text>
          </GlassCard>
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  welcome: {
    fontSize: 20,
    fontWeight: "800",
    letterSpacing: -0.3,
  },
  sub: {
    marginTop: 6,
    fontSize: 13,
    lineHeight: 18,
  },
  form: {
    marginTop: 16,
    gap: 10,
  },
  hints: {
    gap: 8,
  },
  hintCard: {
    paddingVertical: 12,
  },
  roleName: {
    fontSize: 14,
    fontWeight: "800",
  },
  roleDesc: {
    marginTop: 4,
    fontSize: 12,
  },
});
