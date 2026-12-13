// import { useEffect, useRef, useState } from 'react';
// import { Animated, Image, StyleSheet, Dimensions } from 'react-native';
// import * as SplashScreen from 'expo-splash-screen';

// const MIN_DURATION = 1200;

// type Props = {
//   ready: boolean;
//   onFinish: () => void;
// };

// export function AnimatedSplash({ ready, onFinish }: Props) {
//   const { width, height } = Dimensions.get('screen');
//   const opacity = useRef(new Animated.Value(1)).current;
//   const [imageLoaded, setImageLoaded] = useState(false);
//   const shownAt = useRef(0);

//   const onImageLoaded = () => {
//     setImageLoaded(true);
//     shownAt.current = Date.now();
//     SplashScreen.hideAsync();
//   };

//   useEffect(() => {
//     if (!ready || !imageLoaded) return;

//     const elapsed = Date.now() - shownAt.current;
//     const wait = Math.max(0, MIN_DURATION - elapsed);

//     const id = setTimeout(() => {
//       Animated.timing(opacity, {
//         toValue: 0,
//         duration: 1500,
//         useNativeDriver: true,
//       }).start(() => onFinish());
//     }, wait);

//     return () => clearTimeout(id);
//   }, [ready, imageLoaded]);

//   return (
//     <Animated.View pointerEvents="none" style={[styles.container, { opacity }]}>
//       <Image
//         source={require('../../assets/images/splash-icon.png')}
//         style={{ width, height }}
//         resizeMode="cover"
//         fadeDuration={0}
//         onLoadEnd={onImageLoaded}
//       />
//     </Animated.View>
//   );
// }

// const styles = StyleSheet.create({
//   container: {
//     flex:1,
//     position: 'absolute',
//     top: 0,
//     left: 0,
//     zIndex: 999,
//     backgroundColor: '#EFE4D3',
//   },
// });

import { useEventListener } from "expo";
import * as SplashScreen from "expo-splash-screen";
import { useVideoPlayer, VideoView } from "expo-video";
import { useEffect, useRef, useState } from "react";
import { Animated, StyleSheet } from "react-native";

const MAX_WAIT = 7500;

type Props = { ready: boolean; onFinish: () => void };

export function AnimatedSplash({ ready, onFinish }: Props) {
  const opacity = useRef(new Animated.Value(1)).current;
  const [videoDone, setVideoDone] = useState(false);

  const player = useVideoPlayer(
    require("../../assets/videos/splash-small.mp4"),
    (p) => {
      p.muted = true;
      p.loop = false;
      p.play();
    },
  );

  const doneRef = useRef(false);
  const finishVideo = () => {
    if (doneRef.current) return;
    doneRef.current = true;
    SplashScreen.hideAsync();
    setVideoDone(true);
  };

  useEventListener(player, "playToEnd", finishVideo);
  useEventListener(player, "statusChange", ({ status }) => {
    if (status === "error") finishVideo();
  });

  useEffect(() => {
    const id = setTimeout(finishVideo, MAX_WAIT);
    return () => clearTimeout(id);
  }, []);

  useEffect(() => {
    if (!ready || !videoDone) return;
    Animated.timing(opacity, {
      toValue: 0,
      duration: 600,
      useNativeDriver: true,
    }).start(() => onFinish());
  }, [ready, videoDone]);

  return (
    <Animated.View
      style={[styles.container, { opacity, pointerEvents: "none" }]}
    >
      <VideoView
        player={player}
        style={StyleSheet.absoluteFill}
        contentFit="cover"
        nativeControls={false}
        onFirstFrameRender={() => SplashScreen.hideAsync()}
      />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 999,
    backgroundColor: "#EFE4D3",
  },
});
