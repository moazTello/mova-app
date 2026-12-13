import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { AppInput } from '@/components/AppInput';
import { AppText } from '@/components/AppText';
import { Colors, Spacing } from '@/constants/theme';

export const DIMENSION_KEYS = ['Length', 'Width', 'Height', 'Depth'] as const;
export type DimensionKey = (typeof DIMENSION_KEYS)[number];
export type Dimensions = Record<DimensionKey, string>;
export type DimensionErrors = Partial<Record<DimensionKey, string>>;

export const EMPTY_DIMENSIONS: Dimensions = { Length: '', Width: '', Height: '', Depth: '' };
export const DIMENSION_DB_NAMES: Record<DimensionKey, string> = {
  Length: 'الطول',
  Width: 'العرض',
  Height: 'الارتفاع',
  Depth: 'العمق',
};
export const isDimensionOption = (name: string) =>
  Object.values(DIMENSION_DB_NAMES).includes(name.trim());

// بعض الكيبوردات العربية بتكتب ٠-٩ بدل 0-9
export const normalizeDimension = (v: string) =>
  v.trim()
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace('٫', '.')
    .replace(',', '.');

export const validateDimensions = (dims: Dimensions, requiredMsg: string): DimensionErrors => {
  const errors: DimensionErrors = {};
  for (const key of DIMENSION_KEYS) {
    const n = Number(normalizeDimension(dims[key]));
    if (!dims[key].trim() || isNaN(n) || n <= 0) errors[key] = requiredMsg;
  }
  return errors;
};

type Props = {
  value: Dimensions;
  onChange: (v: Dimensions) => void;
  errors?: DimensionErrors;
};

export function DimensionsInput({ value, onChange, errors }: Props) {
  const { t } = useTranslation();
  return (
    <View style={styles.grid}>
      {DIMENSION_KEYS.map((key) => (
        <View key={key} style={styles.cell}>
          <AppText variant="small" color={Colors.textMuted}>
            {t(`productForm.dim.${key}`)}
          </AppText>
          <AppInput
            value={value[key]}
            onChangeText={(v) => onChange({ ...value, [key]: v })}
            keyboardType="decimal-pad"
            error={errors?.[key]}
          />
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.md },
  cell: { flexBasis: '45%', flexGrow: 1, gap: 4 },
});