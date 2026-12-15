
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Building2, Mail, Lock, ArrowRight } from "lucide-react";
import API from "../services/api";

function RecruiterLogin() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await API.post("/recruiter/login", formData);

      localStorage.setItem("token", response.data.token);
      localStorage.setItem(
        "recruiter",
        JSON.stringify(response.data.recruiter)
      );

      // Remove student details to avoid mixing account sessions
      localStorage.removeItem("student");

      navigate("/recruiter/dashboard");
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to login. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-lg p-8">
        <div className="flex justify-center mb-5">
          <div className="bg-blue-100 text-blue-600 p-4 rounded-2xl">
            <Building2 size={32} />
          </div>
        </div>

        <h1 className="text-2xl font-bold text-center text-slate-800">
          Recruiter Login
        </h1>

        <p className="text-center text-slate-500 mt-2 mb-8">
          Sign in to manage your job postings and applicants.
        </p>

        {error && (
          <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm mb-5">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Email Address
            </label>

            <div className="relative">
              <Mail
                size={18}
                className="absolute left-3 top-3.5 text-slate-400"
              />
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="Enter your email"
                required
                className="w-full border border-slate-200 rounded-xl py-3 pl-10 pr-4 outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Password
            </label>

            <div className="relative">
              <Lock
                size={18}
                className="absolute left-3 top-3.5 text-slate-400"
              />
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Enter your password"
                required
                className="w-full border border-slate-200 rounded-xl py-3 pl-10 pr-4 outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-xl flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {loading ? "Logging in..." : "Login as Recruiter"}
            {!loading && <ArrowRight size={18} />}
          </button>
        </form>

        <p className="text-center text-sm text-slate-500 mt-6">
          Don't have a recruiter account?{" "}
          <Link
            to="/recruiter/register"
            className="text-blue-600 font-semibold"
          >
            Register
          </Link>
        </p>

        <p className="text-center text-sm text-slate-500 mt-4">
          Are you a student?{" "}
          <Link to="/login" className="text-blue-600 font-semibold">
            Student Login
          </Link>
        </p>
      </div>
    </div>
  );
}

export default RecruiterLogin;
