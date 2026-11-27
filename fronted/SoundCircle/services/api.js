import axios from "axios";
import Constants from "expo-constants";
import { NativeModules, Platform } from "react-native";

function extractHost(urlLike) {
  if (!urlLike || typeof urlLike !== "string") return null;
  const cleaned = urlLike.replace(/^[a-zA-Z]+:\/\//, "");
  const host = cleaned.split("/")[0]?.split(":")[0];
  return host && /^\d+\.\d+\.\d+\.\d+$/.test(host) ? host : null;
}

const metroHost =
  extractHost(Constants.expoConfig?.hostUri) ||
  extractHost(Constants.linkingUri) ||
  extractHost(NativeModules?.SourceCode?.scriptURL);

const API_URL = metroHost
  ? `http://${metroHost}:5000`
  : Platform.OS === "web"
    ? "http://localhost:5000"
    : "http://10.13.77.246:5000";

const api = axios.create({
  baseURL: API_URL,
  timeout: 8000,
  headers: {
    "Content-Type": "application/json",
  },
});

export const registerUser = async (fname, sname, email, password) => {
  const response = await api.post("/api/auth/register", {
    fname,
    sname,
    email,
    password,
  });
  return response.data;
};

export const loginUser = async (email, password) => {
  const response = await api.post("/api/auth/login", {
    email,
    password,
  });
  return response.data;
};

export default api;
