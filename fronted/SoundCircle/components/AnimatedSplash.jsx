import React, { useEffect, useState } from "react";
import { View, Text, Image, StyleSheet, Animated, Easing } from "react-native";

const SPLASH_BG = "#FFFFFF";
const ACCENT_RED = "#DA2038";
const TEXT_DARK = "#121212";

export default function AnimatedSplash({ onFinish }) {
  const [logoScale] = useState(() => new Animated.Value(0.65));
  const [logoOpacity] = useState(() => new Animated.Value(0));
  const [ring1] = useState(() => new Animated.Value(0));
  const [ring2] = useState(() => new Animated.Value(0));
  const [containerOpacity] = useState(() => new Animated.Value(1));
  const [bars] = useState(() => [
    new Animated.Value(8),
    new Animated.Value(16),
    new Animated.Value(24),
    new Animated.Value(14),
    new Animated.Value(10),
  ]);

  useEffect(() => {
    Animated.parallel([
      Animated.spring(logoScale, {
        toValue: 1,
        friction: 5,
        tension: 65,
        useNativeDriver: true,
      }),
      Animated.timing(logoOpacity, {
        toValue: 1,
        duration: 450,
        useNativeDriver: true,
      }),
    ]).start();

    const makeRingLoop = (anim, delay) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(delay),
          Animated.timing(anim, {
            toValue: 1,
            duration: 1400,
            easing: Easing.out(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(anim, {
            toValue: 0,
            duration: 0,
            useNativeDriver: true,
          }),
        ])
      );

    const ringAnim1 = makeRingLoop(ring1, 0);
    const ringAnim2 = makeRingLoop(ring2, 500);
    ringAnim1.start();
    ringAnim2.start();

    const barAnims = bars.map((bar, idx) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(idx * 90),
          Animated.timing(bar, {
            toValue: 28,
            duration: 320,
            useNativeDriver: false,
          }),
          Animated.timing(bar, {
            toValue: 8,
            duration: 320,
            useNativeDriver: false,
          }),
        ])
      )
    );
    barAnims.forEach((a) => a.start());

    const timer = setTimeout(() => {
      Animated.timing(containerOpacity, {
        toValue: 0,
        duration: 400,
        useNativeDriver: true,
      }).start(() => {
        if (onFinish) onFinish();
      });
    }, 1850);

    return () => {
      clearTimeout(timer);
      ringAnim1.stop();
      ringAnim2.stop();
      barAnims.forEach((a) => a.stop());
    };
  }, [bars, containerOpacity, logoOpacity, logoScale, onFinish, ring1, ring2]);

  const ringStyle = (anim) => ({
    transform: [
      {
        scale: anim.interpolate({
          inputRange: [0, 1],
          outputRange: [0.85, 1.55],
        }),
      },
    ],
    opacity: anim.interpolate({
      inputRange: [0, 0.5, 1],
      outputRange: [0.55, 0.22, 0],
    }),
  });

  return (
    <Animated.View pointerEvents="none" style={[styles.container, { opacity: containerOpacity }]}>
      <View style={styles.logoWrap}>
        <Animated.View style={[styles.pulseRing, ringStyle(ring1)]} />
        <Animated.View style={[styles.pulseRing, ringStyle(ring2)]} />
        <Animated.View
          style={{
            transform: [{ scale: logoScale }],
            opacity: logoOpacity,
          }}
        >
          <Image
            source={require("../assets/images/splash-icon.png")}
            style={styles.logo}
            resizeMode="contain"
          />
        </Animated.View>
      </View>

      <Animated.View style={[styles.textWrap, { opacity: logoOpacity }]}>
        <Text style={styles.title}>SoundCircle</Text>
        <Text style={styles.tagline}>LISTEN • CONNECT • TOGETHER</Text>
      </Animated.View>

      <View style={styles.eqRow}>
        {bars.map((bar, idx) => (
          <Animated.View key={idx} style={[styles.eqBar, { height: bar }]} />
        ))}
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: SPLASH_BG,
    justifyContent: "center",
    alignItems: "center",
    zIndex: 999,
  },
  logoWrap: {
    width: 220,
    height: 220,
    justifyContent: "center",
    alignItems: "center",
  },
  pulseRing: {
    position: "absolute",
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 2,
    borderColor: ACCENT_RED,
  },
  logo: {
    width: 110,
    height: 110,
  },
  textWrap: {
    alignItems: "center",
    marginTop: 28,
  },
  title: {
    fontSize: 34,
    fontWeight: "800",
    color: TEXT_DARK,
    letterSpacing: -0.5,
  },
  tagline: {
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 2.5,
    color: ACCENT_RED,
    marginTop: 6,
  },
  eqRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    height: 32,
    gap: 6,
    marginTop: 34,
  },
  eqBar: {
    width: 5,
    borderRadius: 3,
    backgroundColor: ACCENT_RED,
  },
});
