import { useEffect, useState } from "react";
import { Alert, Pressable, StyleSheet, View } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";
import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import { AppText } from "@/components/AppText";
import { AppInput } from "@/components/AppInput";
import { AppButton } from "@/components/AppButton";
import { BackHeader } from "@/components/BackHeader";
import { Skeleton } from "@/components/Skeleton";
import { useAdminPaymentInfo, useUpdatePaymentInfo } from "@/hooks/usePaymentInfo";
import { PaymentMethod } from "@/services/payment";
import { parseApiError } from "@/utils/apiError";
import { Colors, Radius, Spacing } from "@/constants/theme";
import { useBottomPad } from "@/hooks/useBottomPad";

const MAX_METHODS = 5;
const EMPTY: PaymentMethod = { label: "", value: "" };

export default function AdminPayment() {
  const bottomPad = useBottomPad();
  const { t } = useTranslation();
  const { data, isLoading } = useAdminPaymentInfo();
  const update = useUpdatePaymentInfo();

  const [methods, setMethods] = useState<PaymentMethod[]>([{ label: "Sham Cash", value: "" }]);
  const [accountName, setAccountName] = useState("MOVA");
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!data) return;
    if (data.methods.length) setMethods(data.methods);
    if (data.account_name) setAccountName(data.account_name);
  }, [data]);

  const setMethod = (i: number, field: keyof PaymentMethod, v: string) =>
    setMethods((list) => list.map((m, idx) => (idx === i ? { ...m, [field]: v } : m)));

  const removeMethod = (i: number) => setMethods((list) => list.filter((_, idx) => idx !== i));

  const canSave =
    methods.length > 0 &&
    methods.every((m) => m.label.trim() && m.value.trim()) &&
    !!accountName.trim();

  const onSave = () => {
    setErrors({});
    update.mutate(
      { methods, account_name: accountName },
      {
        onSuccess: () => Alert.alert(t("admin.paymentSaved")),
        onError: (e) => {
          const { message, fieldErrors } = parseApiError(e);
          setErrors(fieldErrors);
          if (!Object.keys(fieldErrors).length) Alert.alert(message);
        },
      },
    );
  };

  return (
    <View style={styles.screen}>
      <BackHeader title={t("admin.payment")} />

      {isLoading ? (
        <View style={styles.content}>
          <Skeleton height={20} width="60%" />
          <Skeleton height={140} radius={Radius.md} />
          <Skeleton height={52} radius={Radius.full} />
        </View>
      ) : (
        <KeyboardAwareScrollView
          bottomOffset={Spacing.xl}
          contentContainerStyle={[styles.content, bottomPad]}
          keyboardShouldPersistTaps="handled"
        >
          <AppText variant="h3">{t("admin.paymentTitle")}</AppText>
          <AppText variant="caption" color={Colors.textMuted}>
            {t("admin.paymentHint")}
          </AppText>

          {methods.map((m, i) => (
            <View key={i} style={styles.card}>
              <View style={styles.cardHeader}>
                <AppText weight="medium">{t("admin.paymentMethod", { n: i + 1 })}</AppText>
                {methods.length > 1 && (
                  <Pressable onPress={() => removeMethod(i)} hitSlop={8}>
                    <Ionicons name="trash-outline" size={20} color={Colors.danger} />
                  </Pressable>
                )}
              </View>
              <AppInput
                icon="wallet-outline"
                placeholder={t("admin.paymentLabel")}
                value={m.label}
                onChangeText={(v) => setMethod(i, "label", v)}
                error={errors[`methods.${i}.label`]}
              />
              <AppInput
                icon="keypad-outline"
                placeholder={t("admin.paymentValue")}
                value={m.value}
                onChangeText={(v) => setMethod(i, "value", v)}
                autoCapitalize="none"
                autoCorrect={false}
                error={errors[`methods.${i}.value`]}
              />
            </View>
          ))}

          {methods.length < MAX_METHODS && (
            <AppButton
              title={t("admin.paymentAdd")}
              icon="add"
              variant="outline"
              onPress={() => setMethods((list) => [...list, { ...EMPTY }])}
            />
          )}

          <AppInput
            icon="person-outline"
            placeholder={t("checkout.accountName")}
            value={accountName}
            onChangeText={setAccountName}
            error={errors.account_name}
          />

          <View style={styles.note}>
            <Ionicons name="information-circle-outline" size={20} color={Colors.gold} />
            <AppText variant="small" color={Colors.wood} style={{ flex: 1 }}>
              {t("admin.paymentWarning")}
            </AppText>
          </View>

          <AppButton
            title={t("admin.save")}
            onPress={onSave}
            loading={update.isPending}
            disabled={!canSave}
          />
        </KeyboardAwareScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.background },
  content: { padding: Spacing.md, gap: Spacing.md },
  card: {
    padding: Spacing.md,
    gap: Spacing.sm,
    backgroundColor: Colors.white,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  note: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
    padding: Spacing.md,
    borderRadius: Radius.md,
    backgroundColor: "#FBF4E6",
  },
});
