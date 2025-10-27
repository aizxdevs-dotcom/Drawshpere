import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import LoginPage from "./app/pages/Login";
import RegisterPage from "./app/pages/Register";
import HomePage from "./app/pages/Home";
import ProfilePage from "./app/pages/Profile";
import "./index.css"; // ensure Tailwind + global styles load
import bgImage from "./assets/website-forms-bg.jpg"; // ✅ import background image

function PrivateRoute({ children }) {
  const token = localStorage.getItem(import.meta.env.VITE_JWT_STORAGE_KEY || "token");
  return token ? children : <Navigate to="/login" />;
}

export default function App() {
  const token = localStorage.getItem(import.meta.env.VITE_JWT_STORAGE_KEY || "token");

  return (
    <div
      className="min-h-screen bg-cover bg-center bg-no-repeat"
      style={{
        backgroundImage: `url(${bgImage})`, // ✅ use imported image
      }}
    >
      <Router>
        <Routes>
          <Route
            path="/"
            element={token ? <Navigate to="/home" /> : <Navigate to="/login" />}
          />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route
            path="/home"
            element={
              <PrivateRoute>
                <HomePage />
              </PrivateRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <PrivateRoute>
                <ProfilePage />
              </PrivateRoute>
            }
          />
        </Routes>
      </Router>
    </div>
  );
}
