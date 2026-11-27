import React, { useState, useRef, useEffect } from "react";
import { View, Text, TextInput, StyleSheet, Pressable, ActivityIndicator } from "react-native";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "../../services/haptics";
import useAuth from "../../hooks/useAuth";
import api from "../../services/api";
import { COLORS } from "../../constants/config";

export default function Login() {
  const { sendOtp, confirmOtp } = useAuth();
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const autoVerifyTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (autoVerifyTimerRef.current) clearTimeout(autoVerifyTimerRef.current);
    };
  }, []);

  const verifyCode = async (targetPhone, code) => {
    try {
      setLoading(true);
      await confirmOtp(targetPhone, code);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      router.replace("/(tabs)/home");
    } catch (_err) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      setErrorMsg("Authentication Denied by Server.");
    } finally {
      setLoading(false);
    }
  };

  const handleSendOTP = async () => {
    if (phone.trim().length < 10) {
      setErrorMsg("Enter a valid 10-digit phone number.");
      return;
    }
    setErrorMsg("");
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setLoading(true);

    try {
      const response = await sendOtp(phone.trim());
      const generated = response.otp;

      setOtp(generated);
      setOtpSent(true);
      setLoading(false);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

      // Auto-use the generated OTP and sign in
      autoVerifyTimerRef.current = setTimeout(() => {
        verifyCode(phone.trim(), generated);
      }, 600);
    } catch (err) {
      setLoading(false);
      setErrorMsg(
        `Backend Offline (${api.defaults.baseURL}): ${err?.message || "Check Network Link"}`
      );
    }
  };

  const handleVerifyOTP = async () => {
    if (autoVerifyTimerRef.current) clearTimeout(autoVerifyTimerRef.current);
    await verifyCode(phone.trim(), otp.trim());
  };

  return (
    <View style={styles.container}>
      <View style={styles.overlay}>
        <Ionicons name="headset-outline" size={60} color={COLORS.primary} style={{ marginBottom: 20 }} />
        <Text style={styles.title}>SoundCircle</Text>
        <Text style={styles.subtitle}>Secure Phone Authentication</Text>

        <View style={styles.form}>
          {errorMsg ? <Text style={styles.error}>{errorMsg}</Text> : null}
          {!otpSent ? (
            <>
              <TextInput
                value={phone}
                onChangeText={setPhone}
                placeholder="Phone Number (e.g. 9876543210)"
                placeholderTextColor={COLORS.textSecondary}
                keyboardType="phone-pad"
                style={styles.input}
              />
              <Pressable style={styles.btnPrimary} onPress={handleSendOTP} disabled={loading}>
                {loading ? (
                  <ActivityIndicator size="small" color={COLORS.background} />
                ) : (
                  <Text style={styles.btnPrimaryText}>Send OTP & Auto Login</Text>
                )}
              </Pressable>
            </>
          ) : (
            <>
              <Text style={styles.infoText}>OTP Auto-Filled for {phone}: {otp}</Text>
              <TextInput
                value={otp}
                onChangeText={setOtp}
                placeholder="Enter 4-digit code"
                placeholderTextColor={COLORS.textSecondary}
                keyboardType="number-pad"
                style={styles.input}
              />
              <Pressable style={styles.btnPrimary} onPress={handleVerifyOTP} disabled={loading}>
                {loading ? (
                  <ActivityIndicator size="small" color={COLORS.background} />
                ) : (
                  <Text style={styles.btnPrimaryText}>Secure Login</Text>
                )}
              </Pressable>
              <Pressable
                onPress={() => {
                  if (autoVerifyTimerRef.current) clearTimeout(autoVerifyTimerRef.current);
                  setOtpSent(false);
                  setOtp("");
                }}
                style={{ marginTop: 20, alignItems: "center" }}
              >
                <Text style={{ color: COLORS.primary, fontWeight: "600" }}>Change Phone Number</Text>
              </Pressable>
            </>
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  overlay: { flex: 1, justifyContent: "center", alignItems: "center", paddingHorizontal: 30 },
  title: { fontSize: 32, color: COLORS.textPrimary, fontWeight: "800", letterSpacing: -1 },
  subtitle: { color: COLORS.textSecondary, fontSize: 14, marginTop: 5, marginBottom: 40 },
  form: { width: "100%", backgroundColor: COLORS.surface, padding: 25, borderRadius: 20, borderWidth: 1, borderColor: "#333" },
  infoText: { color: COLORS.primary, textAlign: "center", marginBottom: 15, fontWeight: "700" },
  input: { backgroundColor: COLORS.surfaceElevated, color: COLORS.textPrimary, borderRadius: 8, paddingHorizontal: 16, height: 55, fontSize: 16, marginBottom: 15 },
  btnPrimary: { backgroundColor: COLORS.primary, height: 55, borderRadius: 27, justifyContent: "center", alignItems: "center", marginTop: 10 },
  btnPrimaryText: { color: COLORS.background, fontSize: 16, fontWeight: "700" },
  error: { color: COLORS.danger, textAlign: "center", marginBottom: 15, fontWeight: "600" },
});
