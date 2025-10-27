import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FiLogOut, FiMenu, FiX, FiHome, FiUser, FiBell } from "react-icons/fi";
import { getNotifications, markNotificationRead, markAllNotificationsRead } from "../services/notificationService";
import { getMe } from "../services/userService";
import { useToast } from "../contexts/ToastContext";

export default function NavBar() {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [me, setMe] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [notifOpen, setNotifOpen] = useState(false);
  const toast = useToast();
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  const handleLogout = () => {
    // perform logout
    localStorage.removeItem(import.meta.env.VITE_JWT_STORAGE_KEY || "token");
    setShowLogoutModal(false);
    navigate("/login");
  };

  const openLogoutModal = () => setShowLogoutModal(true);
  const closeLogoutModal = () => setShowLogoutModal(false);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const data = await getMe();
        if (mounted) setMe(data.user || data);
      } catch (err) {
        // ignore silently
      }
    })();
    return () => (mounted = false);
  }, []);

  const loadNotifications = async () => {
    try {
      const data = await getNotifications(20);
      setNotifications(data.notifications || data || []);
    } catch (err) {
      toast.showToast("Failed to load notifications", "error");
    }
  };

  useEffect(() => {
    // initial load
    loadNotifications();
  }, []);

  const unreadCount = notifications.filter((n) => !n.is_read).length;

  const handleToggleNotif = async () => {
    setNotifOpen((s) => !s);
    if (!notifOpen) {
      await loadNotifications();
    }
  };

  const handleMarkRead = async (id) => {
    try {
      await markNotificationRead(id);
      setNotifications((prev) => prev.map((n) => (n.notification_id === id ? { ...n, is_read: true } : n)));
    } catch (err) {
      toast.showToast("Failed to mark notification", "error");
    }
  };

  return (
    <nav className="bg-gradient-to-r from-violet-600 via-black via-40% to-purple-600 text-white px-4 py-3 shadow-md">
      <div className="flex justify-between items-center">
        {/* Brand */}
        <h1 className="text-3xl font-extrabold tracking-wider bg-gradient-to-r from-pink-400 via-blue-400 to-violet-400 text-transparent bg-clip-text drop-shadow-md">
          DrawSphere
        </h1>

        {/* Desktop Links */}
        <div className="hidden md:flex items-center space-x-6">
          <Link to="/home" className="hover:text-pink-300 transition-colors flex items-center gap-2">
            <FiHome className="text-lg" />
            <span>Home</span>
          </Link>
          <Link to="/profile" className="hover:text-blue-300 transition-colors flex items-center gap-2">
            <FiUser className="text-lg" />
            <span>Profile</span>
          </Link>

          {/* Notifications */}
          <div className="relative">
            <button
              onClick={handleToggleNotif}
              className="p-2 rounded hover:bg-white/10 focus:outline-none flex items-center gap-2"
              title="Notifications"
            >
              <FiBell className="text-white text-xl" />
              <span className="text-sm">Notification</span>
              {unreadCount > 0 && (
                <span className="ml-1 inline-flex items-center justify-center px-2 py-0.5 text-xs font-semibold leading-none text-red-800 bg-red-300 rounded-full">
                  {unreadCount}
                </span>
              )}
            </button>

            {notifOpen && (
              <div className="absolute right-0 mt-2 w-80 bg-black/80 border border-white/20 rounded-lg shadow-md backdrop-blur-md z-50">
                <div className="p-3">
                  <div className="flex items-center justify-between mb-2">
                    <strong className="text-white">Notifications</strong>
                    <button
                      className="text-sm text-gray-300"
                      onClick={async () => {
                        await markAllNotificationsRead();
                        setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
                      }}
                    >
                      Mark all read
                    </button>
                  </div>
                  <div className="max-h-72 overflow-auto space-y-2">
                    {notifications.length === 0 && <div className="text-gray-300">No notifications</div>}
                    {notifications.map((n) => (
                      <div key={n.notification_id} className={`p-2 rounded ${n.is_read ? 'bg-white/5' : 'bg-white/10'}`}>
                        <div className="flex items-start justify-between">
                          <div>
                            <div className="text-sm text-gray-100">{n.message}</div>
                            <div className="text-xs text-gray-400">{new Date(n.created_at || Date.now()).toLocaleString()}</div>
                          </div>
                          {!n.is_read && (
                            <button onClick={() => handleMarkRead(n.notification_id)} className="text-xs text-blue-300">Mark</button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Logout Icon */}
          <button
            onClick={openLogoutModal}
            className="flex items-center space-x-1 hover:text-violet-300 transition-colors"
            title="Logout"
          >
            <FiLogOut className="text-xl" />
            <span className="hidden lg:inline">Logout</span>
          </button>
        </div>

        {/* Mobile burger icon */}
        <button
          onClick={() => setOpen(!open)}
          className="md:hidden focus:outline-none"
          aria-label="Toggle menu"
        >
          {open ? <FiX className="text-2xl" /> : <FiMenu className="text-2xl" />}
        </button>
      </div>

      {/* Mobile Dropdown */}
      {open && (
        <div className="md:hidden mt-3 flex flex-col bg-gradient-to-r from-violet-700 via-black to-blue-700 rounded shadow-lg">
          <Link
            to="/home"
            className="px-4 py-2 hover:bg-violet-800 border-b border-violet-500 transition-colors"
            onClick={() => setOpen(false)}
          >
            Home
          </Link>
          <Link
            to="/profile"
            className="px-4 py-2 hover:bg-blue-800 border-b border-violet-500 transition-colors"
            onClick={() => setOpen(false)}
          >
            Profile
          </Link>
          <button
            onClick={() => {
              setOpen(false);
              openLogoutModal();
            }}
            className="px-4 py-2 flex items-center space-x-2 hover:bg-pink-800 transition-colors"
          >
            <FiLogOut className="text-lg" />
            <span>Logout</span>
          </button>
        </div>
      )}

      {/* Logout confirmation modal */}
      {showLogoutModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="w-full max-w-md mx-4">
            <div className="bg-white/5 backdrop-blur-md border border-white/20 text-white rounded-lg p-6">
              <h3 className="text-lg font-semibold mb-4 text-white">Are you sure you want to logout?</h3>
              <div className="flex justify-end space-x-3">
                <button
                  onClick={closeLogoutModal}
                  className="px-4 py-2 rounded bg-white/10 hover:bg-white/20 text-white"
                >
                  No
                </button>
                <button
                  onClick={handleLogout}
                  className="px-4 py-2 rounded bg-red-500/90 text-white hover:bg-red-600"
                >
                  Yes
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}
