import AsyncStorage from "@react-native-async-storage/async-storage";
import api from "./api";
import { STORAGE_KEYS } from "../constants/config";

export async function requestOtp(phone) {
  const response = await api.post("/api/auth/request-otp", { phone });
  return response.data;
}

export async function verifyOtp(phone, otp) {
  const response = await api.post("/api/auth/verify-otp", { phone, otp });
  const { token } = response.data || {};
  if (token) {
    await AsyncStorage.setItem(STORAGE_KEYS.TOKEN, token);
    await AsyncStorage.setItem(STORAGE_KEYS.USER, JSON.stringify({ phone }));
  }
  return response.data;
}

export async function loginWithEmail(email, password) {
  const response = await api.post("/api/auth/login", { email, password });
  const { token, user } = response.data || {};
  if (token) {
    await AsyncStorage.setItem(STORAGE_KEYS.TOKEN, token);
  }
  if (user) {
    await AsyncStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
  }
  return response.data;
}

export async function registerWithEmail(fname, sname, email, password) {
  const response = await api.post("/api/auth/register", {
    fname,
    sname,
    email,
    password,
  });
  return response.data;
}

export async function getStoredAuth() {
  const [token, rawUser] = await Promise.all([
    AsyncStorage.getItem(STORAGE_KEYS.TOKEN),
    AsyncStorage.getItem(STORAGE_KEYS.USER),
  ]);
  return {
    token,
    user: rawUser ? JSON.parse(rawUser) : null,
  };
}

export async function logout() {
  await AsyncStorage.multiRemove([
    STORAGE_KEYS.TOKEN,
    STORAGE_KEYS.USER,
    STORAGE_KEYS.ACTIVE_ROOM,
  ]);
}
