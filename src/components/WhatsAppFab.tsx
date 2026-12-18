import { PressableScale } from "@/components/PressableScale";
import { Colors, Spacing } from "@/constants/theme";
import { Support } from "@/constants/support";
import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import { Alert, Linking, StyleSheet } from "react-native";

const WHATSAPP_GREEN = "#25D366";

type Props = {
  /** المسافة من تحت الشاشة (فوق شريط التابات) */
  bottom: number;
};

export function WhatsAppFab({ bottom }: Props) {
  const { t } = useTranslation();

  const open = async () => {
    // wa.me بدها الرقم أرقام بس، بلا + ولا مسافات
    const number = Support.whatsapp.replace(/\D/g, "");
    try {
      // أندرويد بيفتح تطبيق واتساب مباشرة إذا منزّل، وإلا بيفتح المتصفح
      await Linking.openURL(`https://wa.me/${number}`);
    } catch {
      Alert.alert(t("errors.generic"));
    }
  };

  return (
    <PressableScale
      onPress={open}
      accessibilityRole="button"
      accessibilityLabel={t("support.whatsapp")}
      style={[styles.fab, { bottom }]}
    >
      <Ionicons name="logo-whatsapp" size={30} color={Colors.white} />
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  fab: {
    position: "absolute",
    end: Spacing.md,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: WHATSAPP_GREEN,
    alignItems: "center",
    justifyContent: "center",
    elevation: 6,
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
  },
});