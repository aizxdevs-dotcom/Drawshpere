import axios from "axios";

const BASE = (import.meta.env.VITE_API_BASE_URL || "").replace(/\/$/, "");
const API_URL = `${BASE}/notifications`;

function authHeader() {
  const token = localStorage.getItem(import.meta.env.VITE_JWT_STORAGE_KEY || "token");
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export async function getNotifications(limit = 20) {
  const res = await axios.get(`${API_URL}/?limit=${limit}`, {
    headers: authHeader(),
  });
  return res.data;
}

export async function markNotificationRead(notificationId) {
  const res = await axios.put(`${API_URL}/${notificationId}/read`, {}, {
    headers: authHeader(),
  });
  return res.data;
}

export async function markAllNotificationsRead() {
  const res = await axios.put(`${API_URL}/read-all`, {}, {
    headers: authHeader(),
  });
  return res.data;
}

export default { getNotifications, markNotificationRead, markAllNotificationsRead };
