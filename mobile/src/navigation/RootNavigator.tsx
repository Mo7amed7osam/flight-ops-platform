import React, { useState } from "react";
import { NavigationContainer, DarkTheme, DefaultTheme, type Theme } from "@react-navigation/native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { LoginScreen } from "../screens/auth/LoginScreen";
import { RegisterScreen } from "../screens/auth/RegisterScreen";
import { NotificationsScreen } from "../screens/common/NotificationsScreen";
import { SettingsScreen } from "../screens/common/SettingsScreen";
import { ComplaintsScreen } from "../screens/provider/ComplaintsScreen";
import { QueueScreen } from "../screens/provider/QueueScreen";
import { ReportsScreen } from "../screens/supervisor/ReportsScreen";
import { SupervisorRequestsScreen } from "../screens/supervisor/RequestsScreen";
import { FlightsScreen } from "../screens/trc/FlightsScreen";
import { RequestsScreen } from "../screens/trc/RequestsScreen";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import { useTheme } from "../context/ThemeContext";

const Tab = createBottomTabNavigator();

export function RootNavigator() {
  const { user } = useAuth();
  const { mode, colors } = useTheme();
  const [authScreen, setAuthScreen] = useState<"login" | "register">("login");

  const navTheme: Theme = {
    ...(mode === "dark" ? DarkTheme : DefaultTheme),
    colors: {
      ...(mode === "dark" ? DarkTheme.colors : DefaultTheme.colors),
      background: colors.bg,
      card: colors.card,
      text: colors.text,
      border: colors.border,
      primary: colors.primary,
      notification: colors.primary,
    },
  };

  if (!user) {
    return (
      <NavigationContainer theme={navTheme}>
        {authScreen === "login" ? (
          <LoginScreen onGoToRegister={() => setAuthScreen("register")} />
        ) : (
          <RegisterScreen onGoToLogin={() => setAuthScreen("login")} />
        )}
      </NavigationContainer>
    );
  }

  return (
    <NavigationContainer theme={navTheme}>
      {user.role === "TRC" ? <TrcTabs /> : null}
      {user.role === "PROVIDER" ? <ProviderTabs /> : null}
      {user.role === "SUPERVISOR" ? <SupervisorTabs /> : null}
    </NavigationContainer>
  );
}

function TrcTabs() {
  const { t } = useLanguage();

  return (
    <Tab.Navigator screenOptions={{ headerShown: false }}>
      <Tab.Screen name={t("Flights")} component={FlightsScreen} />
      <Tab.Screen name={t("Requests")} component={RequestsScreen} />
      <Tab.Screen name={t("Notifications")} component={NotificationsScreen} />
      <Tab.Screen name={t("Settings")} component={SettingsScreen} />
    </Tab.Navigator>
  );
}

function ProviderTabs() {
  const { t } = useLanguage();

  return (
    <Tab.Navigator screenOptions={{ headerShown: false }}>
      <Tab.Screen name={t("Queue")} component={QueueScreen} />
      <Tab.Screen name={t("Complaints")} component={ComplaintsScreen} />
      <Tab.Screen name={t("Notifications")} component={NotificationsScreen} />
      <Tab.Screen name={t("Settings")} component={SettingsScreen} />
    </Tab.Navigator>
  );
}

function SupervisorTabs() {
  const { t } = useLanguage();

  return (
    <Tab.Navigator screenOptions={{ headerShown: false }}>
      <Tab.Screen name={t("Scope")} component={SupervisorRequestsScreen} />
      <Tab.Screen name={t("Reports")} component={ReportsScreen} />
      <Tab.Screen name={t("Notifications")} component={NotificationsScreen} />
      <Tab.Screen name={t("Settings")} component={SettingsScreen} />
    </Tab.Navigator>
  );
}
