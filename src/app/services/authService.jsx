import axios from "axios";

const CLEAN_BASE = (import.meta.env.VITE_API_BASE_URL || "").replace(/\/$/, "");
const API_URL = `${CLEAN_BASE}/users`;

export async function register(userData) {
  const res = await axios.post(`${API_URL}/register`, userData, {
    headers: { "Content-Type": "application/json" },
  });
  return res.data;
}

export async function login(credentials) {
  const res = await axios.post(`${API_URL}/login`, credentials);
  const data = res.data;
  if (data.access_token) {
    localStorage.setItem(
      import.meta.env.VITE_JWT_STORAGE_KEY || "token",
      data.access_token
    );
  }
  return data;
}