import { useEffect, useState } from "react";
import { FiRefreshCw } from "react-icons/fi";
import NavBar from "../components/NavBar";
import PostForm from "../components/forms/PostForm";
import PostCard from "../components/PostCard";
import { getAllPosts } from "../services/postService";

export default function Home() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const loadPosts = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await getAllPosts();
      setPosts(data.posts || []);
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to fetch posts");
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    if (refreshing) return;
    setRefreshing(true);
    await loadPosts();
    setTimeout(() => setRefreshing(false), 500);
  };

  useEffect(() => {
    loadPosts();
  }, []);

  return (
    <div
      className="min-h-screen flex flex-col bg-cover bg-center bg-no-repeat"
      style={{
        backgroundImage: "url('/src/assets/website-forms-bg.jpg')",
      }}
    >
      {/* Gradient overlay for better contrast */}
      <div className="min-h-screen flex flex-col bg-black/50 backdrop-blur-sm">
        <NavBar />

        <main className="flex-grow flex flex-col items-center px-4 py-8 space-y-6 text-white">
          {/* Create Post Form */}
          <div className="bg-white/10 backdrop-blur-md rounded-2xl shadow-lg p-6 w-full max-w-2xl border border-white/20">
            <PostForm onPostCreated={loadPosts} />
          </div>

          {/* Header Row with Reload */}
          <div className="flex items-center justify-between w-full max-w-2xl">
            <h2 className="text-lg font-semibold text-pink-300 drop-shadow-md">
              Recent Posts
            </h2>
            <button
              onClick={handleRefresh}
              className="p-2 rounded-full hover:bg-white/20 transition"
              title="Reload feed"
            >
              <FiRefreshCw
                className={`text-2xl text-blue-300 ${
                  refreshing ? "animate-spin" : ""
                }`}
              />
            </button>
          </div>

          {/* Feed Section */}
          {loading && (
            <p className="text-gray-200 text-center">Loading posts...</p>
          )}
          {error && <p className="text-red-400 text-center">{error}</p>}

          {!loading && !error && posts.length === 0 && (
            <p className="text-gray-200 text-center text-lg">
              No posts yet. Be the first to share something!
            </p>
          )}

          <div className="w-full max-w-2xl space-y-4">
            {posts.map((post) => (
              <PostCard key={post.id} post={post} onPostChanged={loadPosts} />
            ))}
          </div>
        </main>
      </div>
    </div>
  );
}
