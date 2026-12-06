import { StorageKeys } from "@/constants/storageKeys";
import { useAuthStore } from "@/store/authStore";
import { homeFor } from "@/utils/roleRoutes";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Redirect } from "expo-router";
import { useEffect, useState } from "react";

export default function Index() {
  const status = useAuthStore((s) => s.status);
  const user = useAuthStore((s) => s.user);
  const [seen, setSeen] = useState<boolean | null>(null);

  useEffect(() => {
    AsyncStorage.getItem(StorageKeys.onboardingSeen)
      .then((v) => setSeen(!!v))
      .catch(() => setSeen(false));
  }, []);

  // Wait until we've read the flag and checked the session (the splash covers this time)
  if (seen === null || status === "loading") return null;

  // First time after install only
  if (!seen) return <Redirect href="/onboarding" />;

  if (status === "authenticated" && user) return <Redirect href={homeFor(user)} />;
  return <Redirect href="/login" />;
}