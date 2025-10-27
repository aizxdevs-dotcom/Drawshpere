import axios from "axios";

const BASE = (import.meta.env.VITE_API_BASE_URL || "").replace(/\/$/, "");
const API_URL = `${BASE}/users`;

function authHeader() {
  const token = localStorage.getItem(import.meta.env.VITE_JWT_STORAGE_KEY || "token");
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export async function getMe() {
  const res = await axios.get(`${API_URL}/me`, { headers: authHeader() });
  return res.data;
}

export async function listUsers() {
  const res = await axios.get(`${API_URL}/`, { headers: authHeader() });
  return res.data;
}

export async function uploadProfilePicture(image) {
  const formData = new FormData();
  formData.append("image", image);

  const res = await axios.post(`${API_URL}/upload-profile-picture`, formData, {
    headers: {
      ...authHeader(),
      "Content-Type": "multipart/form-data",
    },
  });
  return res.data;
}

export default { getMe, listUsers, uploadProfilePicture };
