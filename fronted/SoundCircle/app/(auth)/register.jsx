import React, { useState } from "react";

import {
  View,
  StyleSheet,
  Text,
  Pressable,
  TextInput,
  Image,
  Alert,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";
import { Link, router } from "expo-router";
import * as Haptics from "../../services/haptics";
import useAuth from "../../hooks/useAuth";

export default function Register() {
  const { register } = useAuth();
  const [fname, setFName] = useState("");
  const [sname, setSname] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    if (!fname.trim() || !sname.trim() || !email.trim() || !password) {
      Alert.alert("Error", "All fields are required");
      return;
    }

    try {
      setLoading(true);
      await register(fname.trim(), sname.trim(), email.trim().toLowerCase(), password);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Alert.alert("Success", "Account created successfully! You can now log in.");
      router.replace("/(auth)/login");
    } catch (error) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      Alert.alert("Failed", error.response?.data?.message || "Registration failed. Check network.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>

      <Image
        source={require("../../assets/images/lock.png")}
        style={styles.backgroundImage}
        resizeMode="cover"
      />

      <View style={styles.overlay}>

        <View style={styles.card}>

          <View style={styles.iconCircle}>
            <Ionicons
              name="person-add"
              size={32}
              color="#FFFFFF"
            />
          </View>

          <Text style={styles.title}>
            Create Account
          </Text>

          <Text style={styles.subtitle}>
            Join SoundCircle today
          </Text>

          {/* First Name */}
          <View style={styles.inputContainer}>
            <Ionicons
              name="person-outline"
              size={20}
              color="rgba(255,255,255,0.9)"
            />

            <TextInput
              value={fname}
              onChangeText={setFName}
              placeholder="First name"
              placeholderTextColor="rgba(255,255,255,0.65)"
              style={styles.input}
            />
          </View>

          {/* Last Name */}
          <View style={styles.inputContainer}>
            <Ionicons
              name="person-outline"
              size={20}
              color="rgba(255,255,255,0.9)"
            />

            <TextInput
              value={sname}
              onChangeText={setSname}
              placeholder="Last name"
              placeholderTextColor="rgba(255,255,255,0.65)"
              style={styles.input}
            />
          </View>

          {/* Email */}
          <View style={styles.inputContainer}>
            <Ionicons
              name="mail-outline"
              size={20}
              color="rgba(255,255,255,0.9)"
            />

            <TextInput
              value={email}
              onChangeText={setEmail}
              placeholder="Enter your email"
              placeholderTextColor="rgba(255,255,255,0.65)"
              keyboardType="email-address"
              autoCapitalize="none"
              style={styles.input}
            />
          </View>

          {/* Password */}
          <View style={styles.inputContainer}>
            <Ionicons
              name="lock-closed-outline"
              size={20}
              color="rgba(255,255,255,0.9)"
            />

            <TextInput
              value={password}
              onChangeText={setPassword}
              placeholder="Create a password"
              placeholderTextColor="rgba(255,255,255,0.65)"
              secureTextEntry
              style={styles.input}
            />
          </View>

          {/* Create Account */}
          <Pressable
            style={styles.button}
            onPress={handleRegister}
            disabled={loading}
          >
            <Text style={styles.buttonText}>
              {loading ? "Creating..." : "Create Account"}
            </Text>

            {!loading && (
              <Ionicons
                name="arrow-forward"
                size={18}
                color="#FFFFFF"
              />
            )}
          </Pressable>

          {/* Divider */}
          <View style={styles.dividerContainer}>
            <View style={styles.divider} />

            <Text style={styles.orText}>
              OR
            </Text>

            <View style={styles.divider} />
          </View>

          {/* Login */}
          <View style={styles.loginContainer}>
            <Text style={styles.loginText}>
              Already have an account?
            </Text>

            <Link
              href="/login"
              style={styles.loginLink}
            >
              Sign In
            </Link>
          </View>

        </View>

      </View>
    </View>
  );
}

const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: "#9F8BF0",
  },

  backgroundImage: {
    position: "absolute",
    width: "100%",
    height: "100%",
    opacity: 0.8,
  },

  overlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 24,
    backgroundColor: "rgba(70, 59, 129, 0.38)",
  },

  card: {
    width: "100%",
    maxWidth: 380,

    paddingHorizontal: 26,
    paddingVertical: 30,

    borderRadius: 28,

    backgroundColor: "rgba(37, 43, 90, 0.58)",

    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.28)",

    shadowColor: "#1C1B3A",
    shadowOffset: {
      width: 0,
      height: 10,
    },
    shadowOpacity: 0.35,
    shadowRadius: 20,

    elevation: 12,
  },

  iconCircle: {
    width: 66,
    height: 66,
    borderRadius: 33,

    backgroundColor: "rgba(255,255,255,0.08)",

    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.55)",

    justifyContent: "center",
    alignItems: "center",
    alignSelf: "center",
  },

  title: {
    fontSize: 24,
    color: "#FFFFFF",
    textAlign: "center",
    fontWeight: "800",
    marginTop: 16,
  },

  subtitle: {
    color: "rgba(255,255,255,0.65)",
    textAlign: "center",
    fontSize: 13,
    marginTop: 6,
    marginBottom: 28,
  },

  inputContainer: {
    flexDirection: "row",
    alignItems: "center",

    backgroundColor: "rgba(255,255,255,0.08)",

    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.18)",

    borderRadius: 14,

    paddingHorizontal: 14,
    height: 52,

    marginBottom: 14,
  },

  input: {
    flex: 1,
    marginLeft: 10,
    color: "#FFFFFF",
    fontSize: 14,
  },

  button: {
    height: 54,
    borderRadius: 14,

    backgroundColor: "#5B5CE2",

    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,

    marginTop: 8,

    shadowColor: "#5B5CE2",
    shadowOffset: {
      width: 0,
      height: 6,
    },
    shadowOpacity: 0.35,
    shadowRadius: 10,

    elevation: 6,
  },

  buttonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
  },

  dividerContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 22,
  },

  divider: {
    flex: 1,
    height: 1,
    backgroundColor: "rgba(255,255,255,0.18)",
  },

  orText: {
    color: "rgba(255,255,255,0.5)",
    fontSize: 11,
    marginHorizontal: 12,
  },

  loginContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },

  loginText: {
    color: "rgba(255,255,255,0.7)",
    fontSize: 13,
    marginRight: 5,
  },

  loginLink: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "800",
  },

});