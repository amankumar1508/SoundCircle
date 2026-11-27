import { useState, useEffect, useCallback } from "react";
import {
  getStoredAuth,
  requestOtp,
  verifyOtp,
  loginWithEmail,
  registerWithEmail,
  logout,
} from "../services/auth";

export default function useAuth() {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  const refreshAuth = useCallback(async () => {
    setLoading(true);
    try {
      const stored = await getStoredAuth();
      setToken(stored.token);
      setUser(stored.user);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshAuth();
  }, [refreshAuth]);

  const sendOtp = useCallback(async (phone) => {
    return requestOtp(phone);
  }, []);

  const confirmOtp = useCallback(async (phone, otp) => {
    const data = await verifyOtp(phone, otp);
    await refreshAuth();
    return data;
  }, [refreshAuth]);

  const login = useCallback(async (email, password) => {
    const data = await loginWithEmail(email, password);
    await refreshAuth();
    return data;
  }, [refreshAuth]);

  const register = useCallback(async (fname, sname, email, password) => {
    return registerWithEmail(fname, sname, email, password);
  }, []);

  const signOut = useCallback(async () => {
    await logout();
    setToken(null);
    setUser(null);
  }, []);

  return {
    user,
    token,
    loading,
    isAuthenticated: Boolean(token),
    sendOtp,
    confirmOtp,
    login,
    register,
    signOut,
    refreshAuth,
  };
}
