import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { register } from "../../services/authService";

export default function RegisterForm() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    username: "",
    name: "",
    email: "",
    password: "",
  });
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await register(form);
      navigate("/login");
    } catch (err) {
      setError(err.response?.data?.detail || "Registration failed");
    }
  };

  return (
    <form
      className="w-full max-w-lg mx-auto bg-white/6 backdrop-blur-md border border-white/10 shadow-xl rounded-2xl px-8 py-8 text-white"
      onSubmit={handleSubmit}
      role="form"
      aria-label="Register form"
    >
      <h2 className="text-3xl font-semibold mb-2 text-center">Create your account</h2>
      <p className="text-sm text-center text-gray-200 mb-6">Join DrawSphere — share ideas and connect</p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        <div>
          <label htmlFor="reg-username" className="block mb-2 text-sm font-medium">Username</label>
          <input
            id="reg-username"
            name="username"
            onChange={handleChange}
            className="w-full px-3 py-2 rounded bg-white/10 placeholder-gray-300 text-white focus:outline-none focus:ring-2 focus:ring-blue-400"
            placeholder="Choose a username"
            required
            aria-required="true"
          />
        </div>

        <div>
          <label htmlFor="reg-name" className="block mb-2 text-sm font-medium">Full name</label>
          <input
            id="reg-name"
            name="name"
            onChange={handleChange}
            className="w-full px-3 py-2 rounded bg-white/10 placeholder-gray-300 text-white focus:outline-none focus:ring-2 focus:ring-blue-400"
            placeholder="Your full name"
            required
            aria-required="true"
          />
        </div>
      </div>

      <div className="mb-4">
        <label htmlFor="reg-email" className="block mb-2 text-sm font-medium">Email</label>
        <input
          id="reg-email"
          type="email"
          name="email"
          onChange={handleChange}
          className="w-full px-3 py-2 rounded bg-white/10 placeholder-gray-300 text-white focus:outline-none focus:ring-2 focus:ring-blue-400"
          placeholder="you@example.com"
          required
          aria-required="true"
        />
      </div>

      <div className="mb-4">
        <label htmlFor="reg-password" className="block mb-2 text-sm font-medium">Password</label>
        <div className="relative">
          <input
            id="reg-password"
            type={showPassword ? "text" : "password"}
            name="password"
            onChange={handleChange}
            className="w-full px-3 py-2 rounded bg-white/10 placeholder-gray-300 text-white focus:outline-none focus:ring-2 focus:ring-blue-400 pr-10"
            placeholder="Create a password"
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
        className="w-full bg-gradient-to-r from-green-500 to-teal-500 hover:from-green-600 hover:to-teal-600 text-white font-semibold py-2 rounded mb-4 transition duration-200"
      >
        Create account
      </button>

      <p className="text-sm text-center text-gray-300">
        Already have an account?{' '}
        <button
          type="button"
          onClick={() => navigate('/login')}
          className="text-blue-300 hover:underline font-medium"
        >
          Login here
        </button>
      </p>
    </form>
  );
}
