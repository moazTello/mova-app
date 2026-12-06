import { Colors, Radius, Spacing } from "@/constants/theme";
import { useEffect } from "react";
import { DimensionValue, StyleProp, StyleSheet, View, ViewStyle } from "react-native";
import Animated, {
  Easing,
  FadeIn,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";

type Props = {
  width?: DimensionValue;
  height?: DimensionValue;
  radius?: number;
  style?: StyleProp<ViewStyle>;
};

/** مستطيل رمادي بيتنفّس (opacity رايحة جاية) مكان المحتوى وقت التحميل */
export function Skeleton({ width = "100%", height = 14, radius = Radius.sm, style }: Props) {
  const opacity = useSharedValue(0.5);

  useEffect(() => {
    opacity.value = withRepeat(
      withTiming(1, { duration: 800, easing: Easing.inOut(Easing.ease) }),
      -1,
      true,
    );
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({ opacity: opacity.value }));

  return (
    <Animated.View
      style={[
        { width, height, borderRadius: radius, backgroundColor: Colors.border },
        animatedStyle,
        style,
      ]}
    />
  );
}

/** نفس شكل ProductCard */
export function ProductCardSkeleton({ width = 160 }: { width?: number }) {
  return (
    <Animated.View entering={FadeIn.duration(200)} style={[styles.card, { width }]}>
      <Skeleton height={120} radius={0} />
      <View style={styles.info}>
        <Skeleton width="80%" />
        <Skeleton width="45%" height={12} />
        <Skeleton width="55%" height={16} />
      </View>
    </Animated.View>
  );
}

/** نفس شكل دائرة القسم بـ CategoryRow */
export function CategorySkeleton() {
  return (
    <View style={styles.category}>
      <Skeleton width={64} height={64} radius={Radius.full} />
      <Skeleton width={52} height={10} />
    </View>
  );
}

/** صف أفقي من كروت المنتجات */
export function ProductRowSkeleton({ count = 3 }: { count?: number }) {
  return (
    <View style={styles.row}>
      {Array.from({ length: count }).map((_, i) => (
        <ProductCardSkeleton key={i} />
      ))}
    </View>
  );
}

/** صف أفقي من دوائر الأقسام */
export function CategoryRowSkeleton({ count = 5 }: { count?: number }) {
  return (
    <View style={[styles.row, { paddingBottom: Spacing.lg }]}>
      {Array.from({ length: count }).map((_, i) => (
        <CategorySkeleton key={i} />
      ))}
    </View>
  );
}

/** شبكة عمودين بشكل ProductGridScreen */
export function ProductGridSkeleton({
  cardWidth,
  count = 6,
}: {
  cardWidth: number;
  count?: number;
}) {
  return (
    <View style={styles.grid}>
      {Array.from({ length: count }).map((_, i) => (
        <ProductCardSkeleton key={i} width={cardWidth} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.white,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: "hidden",
  },
  info: { padding: Spacing.sm, gap: 8 },
  category: { width: 72, alignItems: "center", gap: Spacing.xs },
  row: { flexDirection: "row", gap: Spacing.md, overflow: "hidden" },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.md,
    padding: Spacing.md,
  },
});
