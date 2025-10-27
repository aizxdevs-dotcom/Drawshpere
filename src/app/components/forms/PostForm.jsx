import { useState } from "react";
import { createPost } from "../../services/postService";

export default function PostForm({ onPostCreated }) {
  const [content, setContent] = useState("");
  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImage(file);
      const reader = new FileReader();
      reader.onloadend = () => setImagePreview(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const removeImage = () => {
    setImage(null);
    setImagePreview(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!content.trim() && !image) {
      setError("Post must have either content or an image.");
      return;
    }
    setError("");
    setLoading(true);

    try {
      const newPost = await createPost(content, image);
      setContent("");
      setImage(null);
      setImagePreview(null);
      if (onPostCreated) onPostCreated(newPost); // refresh parent list
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to create post");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      
    >
      <h2 className="text-xl font-semibold mb-4 text-center bg-gradient-to-r from-pink-400 via-blue-400 to-violet-400 text-transparent bg-clip-text drop-shadow-md">
        Create a Post
      </h2>

      <textarea
        placeholder="What's on your mind?"
        value={content}
        onChange={(e) => setContent(e.target.value)}
        rows={4}
        className="w-full px-4 py-3 rounded-lg bg-white/10 text-white placeholder-gray-300 border border-white/30 focus:outline-none focus:ring-2 focus:ring-pink-400 resize-none mb-3"
      ></textarea>

      {imagePreview && (
        <div className="relative mb-3">
          <img
            src={imagePreview}
            alt="Preview"
            className="w-full rounded-lg max-h-64 object-cover"
          />
          <button
            type="button"
            onClick={removeImage}
            className="absolute top-2 right-2 bg-red-500 hover:bg-red-600 text-white rounded-full p-1 text-sm"
          >
            ✕
          </button>
        </div>
      )}

      <div className="mb-4">
        <label htmlFor="post-image" className="cursor-pointer inline-flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-lg transition">
      
          <span>Add File</span>
        </label>
        <input
          id="post-image"
          type="file"
          accept="image/*"
          onChange={handleImageChange}
          className="hidden"
        />
      </div>

      {error && <p className="text-red-300 text-sm mb-3">{error}</p>}

      <button
        type="submit"
        disabled={loading}
        className="w-full bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 hover:opacity-90 text-white font-semibold py-2 rounded-lg transition disabled:opacity-50 shadow-md"
      >
        {loading ? "Posting..." : "Post"}
      </button>
    </form>
  );
}
