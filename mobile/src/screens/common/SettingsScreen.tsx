import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { AppButton } from "../../components/AppButton";
import { GlassCard } from "../../components/GlassCard";
import { HeaderBar } from "../../components/HeaderBar";
import { Screen } from "../../components/Screen";
import { useLanguage } from "../../context/LanguageContext";
import { useTheme } from "../../context/ThemeContext";

export function SettingsScreen() {
  const { colors } = useTheme();
  const { language, isArabic, toggleLanguage, t } = useLanguage();

  return (
    <Screen>
      <HeaderBar title={t("App Settings")} />

      <GlassCard>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>{t("Language")}</Text>
        <View style={styles.row}>
          <Text style={[styles.label, { color: colors.subtext }]}>
            {t("Current language")}: {language === "ar" ? t("Arabic") : t("English")}
          </Text>
        </View>
        <AppButton
          label={isArabic ? t("Switch to English") : t("Switch to Arabic")}
          onPress={toggleLanguage}
          variant="soft"
        />
      </GlassCard>
    </Screen>
  );
}

const styles = StyleSheet.create({
  sectionTitle: {
    fontSize: 15,
    fontWeight: "700",
  },
  row: {
    marginTop: 8,
    marginBottom: 10,
  },
  label: {
    fontSize: 13,
  },
});
