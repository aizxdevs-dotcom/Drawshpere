import axios from "axios";

const BASE = (import.meta.env.VITE_API_BASE_URL || "").replace(/\/$/, "");
// unified API base
const API_URL = `${BASE}/comments`;

function authHeader() {
  const token = localStorage.getItem(import.meta.env.VITE_JWT_STORAGE_KEY || "token");
  return token ? { Authorization: `Bearer ${token}` } : {};
}

// ➕ Create a new top‑level comment
export async function createComment(postId, content, image = null) {
  const form = new FormData();
  form.append("post_id", postId);
  form.append("content", content);
  if (image) {
    form.append("image", image);
  }

  const res = await axios.post(API_URL, form, {
    headers: {
      ...authHeader(),
      "Content-Type": "multipart/form-data",
    },
  });
  return res.data;
}

// ➕ Reply to an existing comment
export async function createReply(postId, parentCommentId, content, image = null) {
  const form = new FormData();
  form.append("post_id", postId);
  form.append("parent_comment_id", parentCommentId);
  form.append("content", content);
  if (image) {
    form.append("image", image);
  }

  const res = await axios.post(`${API_URL}/reply`, form, {
    headers: {
      ...authHeader(),
      "Content-Type": "multipart/form-data",
    },
  });
  return res.data;
}

// 📄 Get all comments + replies for a post
export async function getComments(postId) {
  const res = await axios.get(`${API_URL}/${postId}`);
  return res.data;
}

// ❌ Delete a comment or reply
export async function deleteComment(commentId) {
  const res = await axios.delete(`${API_URL}/${commentId}`, {
    headers: authHeader(),
  });
  return res.data;
}