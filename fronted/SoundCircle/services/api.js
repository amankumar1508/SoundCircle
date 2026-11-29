import axios from "axios";

const API_URL = "https://soundcircle-591x.onrender.com";

const api = axios.create({
  baseURL: API_URL,
  timeout: 25000,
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
