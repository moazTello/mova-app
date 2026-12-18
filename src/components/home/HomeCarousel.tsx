import { Colors, Radius, Spacing } from "@/constants/theme";
import { Image } from "expo-image";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { StyleSheet, View } from "react-native";
import PagerView from "react-native-pager-view";

const BANNERS = [
  require("../../../assets/images/banners/banner-1.jpeg"),
  require("../../../assets/images/banners/banner-2.jpeg"),
  require("../../../assets/images/banners/banner-3.jpeg"),
  require("../../../assets/images/banners/banner-4.jpeg"),
  require("../../../assets/images/banners/banner-5.jpeg"),
  require("../../../assets/images/banners/banner-6.jpeg"),
  require("../../../assets/images/banners/banner-7.jpeg"),
];

// نسبة الصور الأصلية 1344×756، مشان ما ينقص شي من الكتابة اللي عليها
const RATIO = 1344 / 756;
const AUTOPLAY_MS = 4000;

export function HomeCarousel() {
  const { i18n } = useTranslation();
  const pagerRef = useRef<PagerView>(null);
  const [index, setIndex] = useState(0);
  const [dragging, setDragging] = useState(false);

  // تقليب تلقائي، وبيوقف طول ما المستخدم عم يسحب بإيدو
  useEffect(() => {
    if (dragging) return;
    const id = setTimeout(() => {
      pagerRef.current?.setPage((index + 1) % BANNERS.length);
    }, AUTOPLAY_MS);
    return () => clearTimeout(id);
  }, [index, dragging]);

  return (
    <View style={styles.wrap}>
      <View style={styles.card}>
        <PagerView
          ref={pagerRef}
          style={StyleSheet.absoluteFill}
          initialPage={0}
          layoutDirection={i18n.language === "ar" ? "rtl" : "ltr"}
          onPageSelected={(e) => setIndex(e.nativeEvent.position)}
          onPageScrollStateChanged={(e) =>
            setDragging(e.nativeEvent.pageScrollState === "dragging")
          }
        >
          {BANNERS.map((source, i) => (
            <View key={i} style={styles.page} collapsable={false}>
              <Image
                source={source}
                style={styles.image}
                contentFit="cover"
                transition={200}
              />
            </View>
          ))}
        </PagerView>
      </View>

      <View style={styles.dots}>
        {BANNERS.map((_, i) => (
          <View key={i} style={[styles.dot, i === index && styles.dotActive]} />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginBottom: Spacing.lg },
  card: {
    aspectRatio: RATIO,
    borderRadius: Radius.lg,
    overflow: "hidden",
    backgroundColor: Colors.beige,
  },
  page: { flex: 1 },
  image: { width: "100%", height: "100%" },
  dots: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 6,
    marginTop: Spacing.sm,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.beige,
  },
  dotActive: { width: 18, backgroundColor: Colors.primary },
});
