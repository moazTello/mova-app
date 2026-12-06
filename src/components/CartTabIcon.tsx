import { Colors } from "@/constants/theme";
import { Ionicons } from "@expo/vector-icons";
import { useEffect, useRef } from "react";
import { ColorValue, StyleSheet, Text, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
  ZoomIn,
  ZoomOut,
} from "react-native-reanimated";

type Props = {
  color: ColorValue;
  size: number;
  /** الرقم اللي بينعرض عالبادج (عدد المنتجات بالسلة) */
  count: number;
  /** مجموع الكميات: إذا زاد بتنط الأيقونة (حتى لو زدت كمية منتج موجود) */
  totalQuantity?: number;
};

/**
 * أيقونة السلة بالـ tab bar:
 * - بتنط وبتهتز شوي لما ينضاف شي للسلة
 * - البادج بيكبر ويرجع لما يتغير الرقم، وبيطلع/بيختفي بـ zoom
 */
export function CartTabIcon({ color, size, count, totalQuantity }: Props) {
  const iconScale = useSharedValue(1);
  const iconRotate = useSharedValue(0);
  const badgeScale = useSharedValue(1);

  // أول قيمة (وقت تحميل السلة) ما منحرّك عليها
  const prevTotal = useRef<number | null>(null);
  const prevCount = useRef<number | null>(null);

  const total = totalQuantity ?? count;

  useEffect(() => {
    if (prevTotal.current !== null && total > prevTotal.current) {
      iconScale.value = withSequence(
        withTiming(1.3, { duration: 120 }),
        withSpring(1, { damping: 6, stiffness: 250 }),
      );
      iconRotate.value = withSequence(
        withTiming(-12, { duration: 70 }),
        withTiming(12, { duration: 70 }),
        withTiming(-6, { duration: 70 }),
        withSpring(0, { damping: 10 }),
      );
    }
    prevTotal.current = total;
  }, [total]);

  useEffect(() => {
    if (prevCount.current !== null && count !== prevCount.current && count > 0) {
      badgeScale.value = withSequence(
        withTiming(1.4, { duration: 120 }),
        withSpring(1, { damping: 8, stiffness: 300 }),
      );
    }
    prevCount.current = count;
  }, [count]);

  const iconStyle = useAnimatedStyle(() => ({
    transform: [
      { scale: iconScale.value },
      { rotate: `${iconRotate.value}deg` },
    ],
  }));

  const badgeStyle = useAnimatedStyle(() => ({
    transform: [{ scale: badgeScale.value }],
  }));

  return (
    <View style={{ width: size, height: size }}>
      <Animated.View style={iconStyle}>
        <Ionicons name="bag-outline" color={color} size={size} />
      </Animated.View>

      {count > 0 && (
        <Animated.View
          entering={ZoomIn.springify().damping(12)}
          exiting={ZoomOut.duration(150)}
          style={styles.badgeWrap}
        >
          <Animated.View style={[styles.badge, badgeStyle]}>
            <Text style={styles.badgeText}>{count > 99 ? "99+" : count}</Text>
          </Animated.View>
        </Animated.View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  badgeWrap: {
    position: "absolute",
    top: -4,
    end: -10,
  },
  badge: {
    minWidth: 18,
    height: 18,
    paddingHorizontal: 4,
    borderRadius: 9,
    backgroundColor: Colors.gold,
    alignItems: "center",
    justifyContent: "center",
  },
  badgeText: {
    color: Colors.white,
    fontSize: 10,
    fontWeight: "700",
  },
});
