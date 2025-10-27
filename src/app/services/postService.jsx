import axios from "axios";

const CLEAN_BASE = (import.meta.env.VITE_API_BASE_URL || "").replace(/\/$/, "");
// unified API base
const API_URL = `${CLEAN_BASE}/posts`;

// 🔹 get token helper
function getAuthHeader() {
  const token = localStorage.getItem(import.meta.env.VITE_JWT_STORAGE_KEY || "token");
  return token ? { Authorization: `Bearer ${token}` } : {};
}

// =====================================
// 📝 Create a new post (requires JWT)
// =====================================
export async function createPost(content, image = null) {
  const formData = new FormData();
  formData.append("content", content);
  if (image) {
    formData.append("image", image);
  }

  const res = await axios.post(`${API_URL}`, formData, {
    headers: {
      ...getAuthHeader(),
      "Content-Type": "multipart/form-data",
    },
  });
  return res.data;
}

// =====================================
// 💬 Get all posts (public)
// =====================================
export async function getAllPosts() {
  const res = await axios.get(`${API_URL}/`);
  return res.data;
}

// 🛠 Update Post
export async function updatePost(postId, content) {
  const token = localStorage.getItem(import.meta.env.VITE_JWT_STORAGE_KEY || "token");
  const form = new FormData();
  form.append("content", content);

  const res = await axios.put(`${API_URL}/${postId}`, form, {
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "multipart/form-data",
    },
  });
  return res.data;
}

// 🗑 Delete Post
export async function deletePost(postId) {
  const token = localStorage.getItem(import.meta.env.VITE_JWT_STORAGE_KEY || "token");
  const res = await axios.delete(`${API_URL}/${postId}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.data;
}