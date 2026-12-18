import { useEffect, useState } from 'react';
import { FlatList, Pressable, StyleSheet, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { AppText } from './AppText';
import { BottomSheet } from './BottomSheet';
import { Colors, Radius, Spacing } from '@/constants/theme';
import { COUNTRIES, Country, DEFAULT_COUNTRY, countryFromPhone } from '@/constants/countries';

type Props = {
  /** القيمة الكاملة بصيغة E.164: +963933123456 · +4915112345678 */
  value: string;
  onChange: (full: string) => void;
  error?: string;
  editable?: boolean;
};

/** أقصى طول للرقم المحلي: المعروف للدولة، أو حد E.164 (15 رقم مع المفتاح) */
const maxLocal = (c: Country) => c.length ?? 15 - c.dial.length;

export function PhoneInput({ value, onChange, error, editable = true }: Props) {
  const { t, i18n } = useTranslation();
  const isAr = i18n.language === 'ar';
  const [country, setCountry] = useState<Country>(() => countryFromPhone(value) ?? DEFAULT_COUNTRY);
  const [picking, setPicking] = useState(false);

  // لما توصل القيمة من برا (مثلاً رقم المستخدم بتعديل الملف الشخصي) منختار دولتها
  useEffect(() => {
    const c = value ? countryFromPhone(value) : undefined;
    if (c && c.code !== country.code) setCountry(c);
  }, [value]);

  const prefix = `+${country.dial}`;
  const local = value.startsWith(prefix) ? value.slice(prefix.length) : '';

  const emit = (c: Country, digits: string) => {
    const clean = digits.slice(0, maxLocal(c));
    onChange(clean ? `+${c.dial}${clean}` : '');
  };

  const handleChange = (text: string) => {
    // أرقام بس (مع العربية الشرقية)، ومنشيل الصفر بالأول (09.. ← 9..)
    const digits = text
      .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
      .replace(/\D/g, '')
      .replace(/^0+/, '');
    emit(country, digits);
  };

  const pick = (c: Country) => {
    setCountry(c);
    setPicking(false);
    emit(c, local);
  };

  return (
    <View>
      <View style={[styles.box, !!error && { borderColor: Colors.danger }]}>
        <Pressable
          style={styles.prefix}
          onPress={() => editable && setPicking(true)}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel={t('phone.chooseCountry')}
        >
          <AppText>{country.flag}</AppText>
          <AppText weight="medium" color={Colors.textMuted}>
            {prefix}
          </AppText>
          {editable && <Ionicons name="chevron-down" size={14} color={Colors.textMuted} />}
        </Pressable>
        <TextInput
          value={local}
          onChangeText={handleChange}
          placeholder={country.code === 'SY' ? '9XX XXX XXX' : 'X'.repeat(Math.min(maxLocal(country), 10))}
          placeholderTextColor={Colors.textMuted}
          keyboardType="phone-pad"
          autoComplete="tel"
          editable={editable}
          maxLength={maxLocal(country) + 1}
          style={styles.input}
        />
      </View>
      {!!error && (
        <AppText variant="caption" color={Colors.danger} style={{ marginTop: 4 }}>
          {error}
        </AppText>
      )}

      <BottomSheet visible={picking} onClose={() => setPicking(false)}>
        <AppText variant="h3">{t('phone.chooseCountry')}</AppText>
        <FlatList
          data={COUNTRIES}
          keyExtractor={(c) => c.code}
          style={{ maxHeight: 420,marginBottom:20 }}
          renderItem={({ item }) => {
            const selected = item.code === country.code;
            return (
              <Pressable style={styles.row} onPress={() => pick(item)}>
                <AppText>{item.flag}</AppText>
                <AppText style={{ flex: 1 }} weight={selected ? 'bold' : 'regular'}>
                  {isAr ? item.ar : item.en}
                </AppText>
                <AppText color={Colors.textMuted} style={styles.dial}>
                  +{item.dial}
                </AppText>
                {selected && <Ionicons name="checkmark" size={18} color={Colors.primary} />}
              </Pressable>
            );
          }}
        />
      </BottomSheet>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    height: 52,
    paddingHorizontal: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.full,
    backgroundColor: 'rgba(255, 255, 255, 0.75)',
    direction: 'ltr', // الرقم دايماً من اليسار لليمين
  },
  prefix: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingEnd: Spacing.sm,
    borderEndWidth: 1,
    borderEndColor: Colors.border,
  },
  input: {
    flex: 1,
    height: '100%',
    fontSize: 16,
    letterSpacing: 1,
    color: Colors.text,
    textAlign: 'left',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingVertical: Spacing.sm + 2,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  dial: { direction: 'ltr' },
});
// نسخة ١٨/١٢
// https://expo.dev/accounts/moaz_tello/projects/mova/builds/8ab407ed-0917-4c49-81fd-f42e25e1763b