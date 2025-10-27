import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { login } from "../../services/authService";

export default function LoginForm() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await login(form);
      navigate("/home");
    } catch (err) {
      setError(err.response?.data?.detail || "Login failed");
    }
  };

  return (
    <form
      className="w-full max-w-md mx-auto bg-white/6 backdrop-blur-md border border-white/10 shadow-xl rounded-2xl px-8 py-8 text-white"
      onSubmit={handleSubmit}
      role="form"
      aria-label="Login form"
    >
      <h2 className="text-3xl font-semibold mb-4 text-center">Welcome back</h2>
      <p className="text-sm text-center text-gray-200 mb-6">Sign in to continue to DrawSphere</p>

      {/* Email */}
      <div className="mb-4">
        <label htmlFor="login-email" className="block mb-2 text-sm font-medium">Email</label>
        <input
          id="login-email"
          type="email"
          name="email"
          value={form.email}
          onChange={handleChange}
          className="w-full px-3 py-2 rounded bg-white/10 placeholder-gray-300 text-white focus:outline-none focus:ring-2 focus:ring-blue-400"
          placeholder="you@example.com"
          required
          aria-required="true"
        />
      </div>

      {/* Password */}
      <div className="mb-4">
        <label htmlFor="login-password" className="block mb-2 text-sm font-medium">Password</label>
        <div className="relative">
          <input
            id="login-password"
            type={showPassword ? "text" : "password"}
            name="password"
            value={form.password}
            onChange={handleChange}
            className="w-full px-3 py-2 rounded bg-white/10 placeholder-gray-300 text-white focus:outline-none focus:ring-2 focus:ring-blue-400 pr-10"
            placeholder="Enter your password"
            required
            aria-required="true"
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            className="absolute inset-y-0 right-0 flex items-center px-3 text-gray-200 hover:text-white"
            aria-pressed={showPassword}
            aria-label={showPassword ? "Hide password" : "Show password"}
            title={showPassword ? "Hide password" : "Show password"}
          >
            {showPassword ? "🙈" : "👁️"}
          </button>
        </div>
      </div>

      {error && (
        <p className="text-red-400 text-sm mb-4" role="alert">
          {error}
        </p>
      )}

      <button
        type="submit"
        className="w-full bg-gradient-to-r from-blue-500 to-indigo-500 hover:from-blue-600 hover:to-indigo-600 text-white font-semibold py-2 rounded mb-4 transition duration-200"
      >
        Sign in
      </button>

      <p className="text-sm text-center text-gray-300">
        Don’t have an account?{' '}
        <button
          type="button"
          onClick={() => navigate('/register')}
          className="text-blue-300 hover:underline font-medium"
        >
          Create one
        </button>
      </p>
    </form>
  );
}
