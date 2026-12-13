import { AppButton } from "@/components/AppButton";
import { AppInput } from "@/components/AppInput";
import { BackHeader } from "@/components/BackHeader";
import { FormSection } from "@/components/FormSection";
import {
  FOOTER_KEYBOARD_OFFSET,
  KeyboardFooter,
} from "@/components/KeyboardFooter";
import { CategoryPicker } from "@/components/seller/CategoryPicker";
import {
  DIMENSION_KEYS,
  DimensionErrors,
  Dimensions,
  DimensionsInput,
  EMPTY_DIMENSIONS,
  normalizeDimension,
  validateDimensions,
  DIMENSION_DB_NAMES,
} from "@/components/seller/DimensionsInput";
import { ImagesPicker } from "@/components/seller/ImagesPicker";
import { OptionsEditor } from "@/components/seller/OptionsEditor";
import { Colors, Spacing } from "@/constants/theme";
import { useCreateProduct } from "@/hooks/useSellerProducts";
import { ProductOptionInput } from "@/services/seller";
import { parseApiError } from "@/utils/apiError";
import { router } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Alert, StyleSheet, View } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";
import { useSafeAreaInsets } from "react-native-safe-area-context";
export default function NewProduct() {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const create = useCreateProduct();

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [stock, setStock] = useState("");
  const [categoryId, setCategoryId] = useState<string>();
  const [options, setOptions] = useState<ProductOptionInput[]>([]);
  const [images, setImages] = useState<string[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [dimensions, setDimensions] = useState<Dimensions>(EMPTY_DIMENSIONS);
  const [dimErrors, setDimErrors] = useState<DimensionErrors>({});
  const onSave = () => {
    const dimErrs = validateDimensions(
      dimensions,
      t("productForm.dimensionRequired"),
    );
    setDimErrors(dimErrs);
    setErrors(
      categoryId ? {} : { category_id: t("productForm.categoryRequired") },
    );
    if (!categoryId || Object.keys(dimErrs).length) return;

    const dimensionOptions = DIMENSION_KEYS.map((key) => ({
      option_name: DIMENSION_DB_NAMES[key],
      option_value: normalizeDimension(dimensions[key]),
    }));

    create.mutate(
      {
        name: name.trim(),
        description: description.trim(),
        price: price.trim(),
        stock: stock.trim(),
        category_id: categoryId,
        options: [...dimensionOptions, ...options],
        images,
      },
      {
        onSuccess: () => {
          Alert.alert(t("productForm.saved"));
          router.back();
        },
        onError: (e) => {
          const { message, fieldErrors } = parseApiError(e);
          setErrors(fieldErrors);
          if (!Object.keys(fieldErrors).length) Alert.alert(message);
        },
      },
    );
  };

  return (
    <View style={{ flex: 1, backgroundColor: Colors.background }}>
      <BackHeader title={t("productForm.newTitle")} />

      <KeyboardAwareScrollView
        bottomOffset={FOOTER_KEYBOARD_OFFSET}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <FormSection title={t("productForm.images")}>
          <ImagesPicker
            images={images}
            onAdd={(uris) => setImages((prev) => [...prev, ...uris])}
            onRemove={(i) =>
              setImages((prev) => prev.filter((_, idx) => idx !== i))
            }
          />
        </FormSection>

        <FormSection title={t("productForm.name")}>
          <AppInput value={name} onChangeText={setName} error={errors.name} />
        </FormSection>

        <FormSection title={t("productForm.description")}>
          <AppInput
            value={description}
            onChangeText={setDescription}
            error={errors.description}
            multiline
          />
        </FormSection>

        <View style={styles.row}>
          <View style={{ flex: 1 }}>
            <FormSection title={t("productForm.price")}>
              <AppInput
                value={price}
                onChangeText={setPrice}
                keyboardType="decimal-pad"
                error={errors.price}
              />
            </FormSection>
          </View>
          <View style={{ flex: 1 }}>
            <FormSection title={t("productForm.stock")}>
              <AppInput
                value={stock}
                onChangeText={setStock}
                keyboardType="number-pad"
                error={errors.stock}
              />
            </FormSection>
          </View>
        </View>

        <FormSection title={t("productForm.category")}>
          <CategoryPicker
            value={categoryId}
            onChange={setCategoryId}
            error={errors.category_id}
          />
        </FormSection>
        <FormSection
          title={t("productForm.dimensions")}
          hint={t("productForm.dimensionsHint")}
        >
          <DimensionsInput
            value={dimensions}
            onChange={setDimensions}
            errors={dimErrors}
          />
        </FormSection>
        <FormSection
          title={t("productForm.options")}
          hint={t("productForm.optionsHint")}
        >
          <OptionsEditor
            options={options}
            onAdd={(o) => setOptions((prev) => [...prev, o])}
            onRemove={(i) =>
              setOptions((prev) => prev.filter((_, idx) => idx !== i))
            }
          />
        </FormSection>
      </KeyboardAwareScrollView>

      <KeyboardFooter
        style={[styles.footer, { paddingBottom: insets.bottom + Spacing.md }]}
      >
        <AppButton
          title={t("productForm.save")}
          onPress={onSave}
          loading={create.isPending}
        />
      </KeyboardFooter>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { padding: Spacing.md, gap: Spacing.lg, paddingBottom: Spacing.xl },
  row: { flexDirection: "row", gap: Spacing.md },
  footer: {
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
});
