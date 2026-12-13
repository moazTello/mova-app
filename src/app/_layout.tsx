import i18n, { initI18n } from "@/i18n";
import { registerSessionGuard } from "@/services/sessionGuard";
import { useAuthStore } from "@/store/authStore";
import {
  Poppins_400Regular,
  Poppins_500Medium,
  Poppins_700Bold,
} from "@expo-google-fonts/poppins";
import {
  Tajawal_400Regular,
  Tajawal_500Medium,
  Tajawal_700Bold,
} from "@expo-google-fonts/tajawal";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useEffect, useState } from "react";
import { I18nManager, View } from "react-native";
// import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AnimatedSplash } from "@/components/AnimatedSplash";
import { AppButton } from "@/components/AppButton";
import { AppText } from "@/components/AppText";
import { Colors, Spacing } from "@/constants/theme";
import { queryClient } from "@/services/queryClient";
import { Ionicons } from "@expo/vector-icons";
import { QueryClientProvider } from "@tanstack/react-query";
import { ErrorBoundaryProps } from "expo-router";
import { KeyboardProvider } from "react-native-keyboard-controller";
import { StatusBar } from "expo-status-bar";
SplashScreen.preventAutoHideAsync();
registerSessionGuard();
// const queryClient = new QueryClient({
//   defaultOptions: {
//     queries: { staleTime: 60 * 1000, retry: 1 },
//   },
// });
export default function RootLayout() {
  const [appReady, setAppReady] = useState(false);
  const [splashDone, setSplashDone] = useState(false);
  const [fontsLoaded] = useFonts({
    Tajawal_400Regular,
    Tajawal_500Medium,
    Tajawal_700Bold,
    Poppins_400Regular,
    Poppins_500Medium,
    Poppins_700Bold,
  });

  useEffect(() => {
    (async () => {
      await initI18n();
      await useAuthStore.getState().bootstrap();
    })().finally(() => setAppReady(true));
  }, []);

  const ready = appReady && fontsLoaded;

  // الاتجاه الأصلي (I18nManager) هو الأساس. style.direction بس احتياط إذا ما انطبق
  // (مثلاً بـ Expo Go)، لأنو على أندرويد بيخلي النص العربي ينقص بعد الرجوع للشاشة
  const wantRTL = i18n.language === "ar";
  const direction =
    ready && I18nManager.isRTL !== wantRTL
      ? wantRTL
        ? "rtl"
        : "ltr"
      : undefined;

  // useEffect(() => {
  //   if (ready) SplashScreen.hideAsync();
  // }, [ready]);

  return (
    <QueryClientProvider client={queryClient}>
    <KeyboardProvider>
    <View style={{ flex: 1, direction }}>
        {ready && <Stack screenOptions={{ headerShown: false }} />}
        {!splashDone && (
          <AnimatedSplash ready={ready} onFinish={() => setSplashDone(true)} />
        )}
        <StatusBar style={splashDone ? "dark" : "light"} />
      </View>
    </KeyboardProvider>
    </QueryClientProvider>
  );
}
export function ErrorBoundary({ error, retry }: ErrorBoundaryProps) {
  if (__DEV__) console.error(error);

  return (
    <View
      style={{
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        gap: Spacing.md,
        padding: Spacing.lg,
        backgroundColor: Colors.background,
      }}
    >
      <Ionicons name="alert-circle-outline" size={64} color={Colors.beige} />
      <StatusBar style="dark" />
      <AppText variant="h3" center>
        {i18n.t("errors.generic")}
      </AppText>
      <AppButton
        title={i18n.t("errors.retry")}
        icon="refresh"
        onPress={retry}
        style={{ alignSelf: "stretch" }}
      />
    </View>
  );
}
