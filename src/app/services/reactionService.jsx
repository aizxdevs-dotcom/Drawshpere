import axios from "axios";

const BASE = (import.meta.env.VITE_API_BASE_URL || "").replace(/\/$/, "");
const API_URL = `${BASE}/reactions`;

function authHeader() {
  const token = localStorage.getItem(import.meta.env.VITE_JWT_STORAGE_KEY || "token");
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export async function createReaction(postId, type) {
  const body = { post_id: postId, type };
  const res = await axios.post(API_URL, body, {
    headers: {
      "Content-Type": "application/json",
      ...authHeader(),
    },
  });
  return res.data;
}

// Fetch all reactions
export async function getReactions() {
  const res = await axios.get(API_URL, { headers: authHeader() });
  return res.data;
}

export async function deleteReaction(postId) {
  const res = await axios.delete(`${API_URL}/${postId}`, { headers: authHeader() });
  return res.data;
}

export async function getReactionsForPost(postId) {
  const res = await axios.get(`${API_URL}/post/${postId}`, { headers: authHeader() });
  // Expect shape: { counts: {...}, user_reaction: 'like' | null }
  return res.data;
}

// Compute per-type counts for a given post by fetching all reactions and filtering
export async function getReactionCountsForPost(postId) {
  const res = await getReactions();
  // res may be an array of reaction objects
  const arr = Array.isArray(res) ? res : (res.reactions || []);
  const counts = { like: 0, love: 0, haha: 0, care: 0, total: 0 };
  for (const r of arr) {
    if (!r || r.post_id !== postId) continue;
    const t = (r.type || "").toLowerCase();
    if (counts.hasOwnProperty(t)) counts[t] += 1;
    counts.total += 1;
  }
  return counts;
}

export default { createReaction, getReactions, getReactionCountsForPost, deleteReaction, getReactionsForPost };
