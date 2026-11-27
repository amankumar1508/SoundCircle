import { View, Text, Image, StyleSheet, Pressable } from "react-native";
import { Link } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from '../services/haptics';

export default function Index() {
  return (
    <View style={styles.container}>
      <View style={styles.topGlow} />

      <View style={styles.top}>
        <Ionicons name="headset-outline" size={60} color="#1DB954" style={styles.logoIcon} />
        <Text style={styles.logo}>SoundCircle</Text>
        <Text style={styles.tagline}>LISTEN • CONNECT • TOGETHER</Text>
      </View>

      <View style={styles.imageSection}>
        <View style={styles.imageCard}>
          <Image
            source={require("../assets/images/image.png")}
            style={styles.image}
            resizeMode="contain"
          />
        </View>
      </View>

      <View style={styles.bottom}>
        <Text style={styles.heading}>Feel the music,{"\n"}together.</Text>
        <Text style={styles.description}>
          Create your circle, invite your friends, and enjoy music
          together wherever life takes you.
        </Text>

        <Link href="/login" asChild>
          <Pressable style={styles.button} onPress={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)}>
            <Text style={styles.buttonText}>Get Started</Text>
            <Ionicons name="arrow-forward" style={styles.arrow} size={24} />
          </Pressable>
        </Link>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1, backgroundColor: "#121212", paddingHorizontal: 24, paddingTop: 55, paddingBottom: 30, overflow: "hidden",
  },
  topGlow: {
    position: "absolute", width: 350, height: 350, borderRadius: 175, backgroundColor: "#1DB954", top: -180, right: -100, opacity: 0.15,
  },
  top: { alignItems: "center" },
  logoIcon: { marginTop: 20 },
  logo: { fontSize: 32, fontWeight: "800", color: "#FFFFFF", marginTop: 12, letterSpacing: -1 },
  tagline: { fontSize: 9, fontWeight: "700", letterSpacing: 2, color: "#A7A7A7", marginTop: 5 },
  imageSection: { flex: 1, justifyContent: "center", alignItems: "center" },
  imageCard: { width: "100%", height: 300, borderRadius: 32, backgroundColor: "#1A1A1A", justifyContent: "center", alignItems: "center", shadowColor: "#000", shadowOffset: { width: 0, height: 14 }, shadowOpacity: 0.3, shadowRadius: 20, elevation: 10, borderWidth: 1, borderColor: "#333" },
  image: { width: "94%", height: "95%" },
  bottom: { alignItems: "center" },
  heading: { fontSize: 32, fontWeight: "800", color: "#FFFFFF", textAlign: "center", lineHeight: 38 },
  description: { fontSize: 14, color: "#A7A7A7", textAlign: "center", lineHeight: 21, marginTop: 10, paddingHorizontal: 10, marginBottom: 30 },
  button: { width: "100%", height: 56, backgroundColor: "#1DB954", borderRadius: 28, justifyContent: "center", alignItems: "center", flexDirection: "row" },
  buttonText: { color: "#121212", fontSize: 16, fontWeight: "800" },
  arrow: { position: "absolute", right: 22, color: "#121212" },
});