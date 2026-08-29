import {
  View,
  Text,
  Image,
  StyleSheet,
  Pressable,
} from "react-native";

import { Link } from "expo-router";

export default function Index() {
  return (
    <View style={styles.container}>

      {/* Top glow */}
      <View style={styles.topGlow} />

      {/* Header */}
      <View style={styles.top}>
        <View style={styles.logoBadge}>
          <Text style={styles.logoIcon}>♫</Text>
        </View>

        <Text style={styles.logo}>SoundCircle</Text>

        <Text style={styles.tagline}>
          LISTEN • CONNECT • TOGETHER
        </Text>
      </View>

      {/* Image Card */}
      <View style={styles.imageSection}>
        <View style={styles.imageCard}>
          <Image
            source={require("../assets/images/image.png")}
            style={styles.image}
            resizeMode="contain"
          />
        </View>
      </View>

      {/* Bottom */}
      <View style={styles.bottom}>
        <Text style={styles.heading}>
          Feel the music,{"\n"}together.
        </Text>

        <Text style={styles.description}>
          Create your circle, invite your friends, and enjoy music
          together wherever life takes you.
        </Text>

        <Link href="/login" asChild>
          <Pressable style={styles.button}>
            <Text style={styles.buttonText}>
              Start Listening
            </Text>

            <Text style={styles.arrow}>→</Text>
          </Pressable>
        </Link>
      </View>

    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#EEF0FF",
    paddingHorizontal: 24,
    paddingTop: 55,
    paddingBottom: 30,
    overflow: "hidden",
  },

  topGlow: {
    position: "absolute",
    width: 350,
    height: 350,
    borderRadius: 175,
    backgroundColor: "#D9D6FF",
    top: -180,
    right: -100,
    opacity: 0.7,
  },

  top: {
    alignItems: "center",
  },

  logoBadge: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: "#5B5CE2",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#5B5CE2",
    shadowOffset: {
      width: 0,
      height: 8,
    },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },

  logoIcon: {
    color: "#FFFFFF",
    fontSize: 28,
  },

  logo: {
    fontSize: 32,
    fontWeight: "800",
    color: "#252B45",
    marginTop: 12,
    letterSpacing: 0.5,
  },

  tagline: {
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 2,
    color: "#747A99",
    marginTop: 7,
  },

  imageSection: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  imageCard: {
    width: "100%",
    height: 300,
    borderRadius: 32,
    backgroundColor: "#C9D2F3",

    justifyContent: "center",
    alignItems: "center",

    shadowColor: "#7375E8",
    shadowOffset: {
      width: 0,
      height: 14,
    },
    shadowOpacity: 0.22,
    shadowRadius: 20,
    elevation: 10,
  },

  image: {
    width: "94%",
    height: "95%",
  },

  bottom: {
    alignItems: "center",
  },

  heading: {
    fontSize: 30,
    fontWeight: "800",
    color: "#252B45",
    textAlign: "center",
    lineHeight: 36,
  },

  description: {
    fontSize: 14,
    color: "#666D87",
    textAlign: "center",
    lineHeight: 21,
    marginTop: 10,
    paddingHorizontal: 10,
  },

  button: {
    width: "100%",
    height: 56,
    backgroundColor: "#5B5CE2",
    borderRadius: 18,

    marginTop: 24,

    justifyContent: "center",
    alignItems: "center",
    flexDirection: "row",

    shadowColor: "#5B5CE2",
    shadowOffset: {
      width: 0,
      height: 8,
    },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 8,
  },

  buttonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "800",
  },

  arrow: {
    position: "absolute",
    right: 22,
    color: "#FFFFFF",
    fontSize: 24,
    fontWeight: "bold",
  },
});