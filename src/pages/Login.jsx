
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Mail,
  Lock,
  GraduationCap,
  ArrowRight,
  Sparkles,
} from "lucide-react";
import "./Login.css";
import api from "../lib/api";

function Login() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [error, setError] = useState("");

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));

    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      const response = await api.post("/auth/login", {
        email: formData.email.trim(),
        password: formData.password,
      });

      const { token, user } = response.data;

      localStorage.setItem("campusconnectToken", token);
      localStorage.setItem("campusconnectSession", JSON.stringify(user));

      navigate("/", { replace: true });
    } catch (error) {
      setError(
        error.response?.data?.message ||
        "Unable to sign in. Please check your details and try again."
      );
    }
  };

  return (
    <main className="auth-page">

      <div className="auth-orb auth-orb-one"></div>
      <div className="auth-orb auth-orb-two"></div>

      <div className="auth-wrapper">

        <Link to="/login" className="auth-brand">
          <span className="auth-brand-icon">
            <GraduationCap size={25} />
          </span>
          campusconnect<span className="auth-brand-dot">.</span>
        </Link>

        <section className="auth-card">

          <div className="auth-heading">
            <div className="auth-heading-icon">
              <Sparkles size={21} />
            </div>

            <span className="auth-eyebrow">
              YOUR CAMPUS, YOUR COMMUNITY
            </span>

            <h1>Welcome back.</h1>

            <p>
              Sign in to continue your CampusConnect journey.
            </p>
          </div>

          <form className="auth-form" onSubmit={handleSubmit}>

            <div className="auth-field">
              <label htmlFor="login-email">
                Email Address
              </label>

              <div className="auth-input">
                <Mail size={18} />

                <input
                  id="login-email"
                  type="email"
                  name="email"
                  placeholder="Enter your email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="auth-field">
              <label htmlFor="login-password">
                Password
              </label>

              <div className="auth-input">
                <Lock size={18} />

                <input
                  id="login-password"
                  type="password"
                  name="password"
                  placeholder="Enter your password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            {error && (
              <div className="auth-error" role="alert">
                {error}
              </div>
            )}

            <button type="submit" className="auth-submit">
              Sign In
              <ArrowRight size={18} />
            </button>

          </form>

          <div className="auth-switch">
            New to CampusConnect?
            <Link to="/signup"> Create an account</Link>
          </div>

        </section>

        <p className="auth-footer">
          © 2026 CampusConnect. Built for campus life.
        </p>

      </div>
    </main>
  );
}

export default Login;
