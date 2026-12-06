import { ReactNode } from "react";
import { StyleProp, ViewStyle } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";

/** أول كم عنصر بيطلعوا ورا بعض، والباقي (اللي بيبينوا بالسكرول) بيطلعوا فوراً */
const STAGGER_COUNT = 8;
const STAGGER_MS = 60;

type Props = {
  index: number;
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
};

/**
 * بيلف أي عنصر بقائمة: بيطلع بـ fade وطلعة خفيفة من تحت،
 * وكل عنصر بيتأخر شوي عن اللي قبله.
 * الحركة بتصير بس أول ما ينعرض العنصر (مو مع كل re-render أو ترتيب).
 */
export function FadeInItem({ index, children, style }: Props) {
  const delay = index < STAGGER_COUNT ? index * STAGGER_MS : 0;

  return (
    <Animated.View
      style={style}
      entering={FadeInDown.delay(delay).duration(350).springify().damping(16)}
    >
      {children}
    </Animated.View>
  );
}
