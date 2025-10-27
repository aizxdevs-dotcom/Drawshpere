import { useEffect, useState } from "react";
import NavBar from "../components/NavBar";
import { getMe, uploadProfilePicture } from "../services/userService";
import { useToast } from "../contexts/ToastContext";

export default function ProfilePage() {
  const [me, setMe] = useState(null);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const toast = useToast();

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const data = await getMe();
        if (mounted) setMe(data.user || data);
      } catch (err) {
        // ignore
      }
    })();
    return () => (mounted = false);
  }, []);

  const handleFile = (e) => {
    const f = e.target.files?.[0] || null;
    if (!f) return;
    setFile(f);
    setPreview(URL.createObjectURL(f));
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) {
      toast.showToast("Please pick an image first", "error");
      return;
    }
    setLoading(true);
    try {
      const data = await uploadProfilePicture(file);
      toast.showToast("Profile picture updated", "success");
      setMe(data.user || data);
      setFile(null);
      setPreview(null);
    } catch (err) {
      toast.showToast(err?.response?.data?.detail || "Upload failed", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen flex flex-col bg-cover bg-center bg-no-repeat"
      style={{ backgroundImage: "url('/src/assets/website-forms-bg.jpg')" }}
    >
      <div className="min-h-screen flex flex-col bg-black/50 backdrop-blur-sm">
        <NavBar />

        <main className="flex-grow flex flex-col items-center px-4 py-8 space-y-6 text-white">
          <div className="w-full max-w-2xl bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20">
            <h2 className="text-lg font-semibold text-pink-300 mb-4">Your Profile</h2>

            {me && (
              <div className="flex items-center gap-4 mb-4">
                {me.profile_picture ? (
                  <img src={me.profile_picture} alt={me.username} className="w-20 h-20 rounded-full object-cover border border-white/20" />
                ) : (
                  <div className="w-20 h-20 rounded-full bg-pink-500/30 flex items-center justify-center text-white font-bold text-xl">{me.username?.charAt(0)?.toUpperCase() || 'U'}</div>
                )}

                <div>
                  <div className="font-semibold text-pink-300">{me.username}</div>
                  <div className="text-gray-300 text-sm">{me.email}</div>
                </div>
              </div>
            )}

            <form onSubmit={handleUpload} className="space-y-3">
              {preview && (
                <div>
                  <img src={preview} alt="preview" className="w-44 rounded-md object-cover border border-white/20 mb-2" />
                </div>
              )}

              <div className="flex items-center gap-3">
                <input type="file" accept="image/*" onChange={handleFile} />
                <button type="submit" disabled={loading} className="bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 px-4 py-2 rounded-lg text-white font-semibold">
                  {loading ? 'Uploading...' : 'Upload Profile Picture'}
                </button>
              </div>
            </form>
          </div>
        </main>
      </div>
    </div>
  );
}
