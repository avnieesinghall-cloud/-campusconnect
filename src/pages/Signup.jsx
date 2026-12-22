
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  UserRound,
  Mail,
  Lock,
  GraduationCap,
  ArrowRight,
  Sparkles,
} from "lucide-react";
import "./Signup.css";
import api from "../lib/api";

function Signup() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    studentId: "",
    password: "",
    confirmPassword: "",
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

    if (formData.password.length < 6) {
      setError("Password must contain at least 6 characters.");
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      const response = await api.post("/auth/signup", {
        name: formData.name.trim(),
        email: formData.email.trim(),
        studentId: formData.studentId.trim(),
        password: formData.password,
      });

      alert(response.data.message || "Your account has been created successfully.");
      navigate("/login", { replace: true });
    } catch (error) {
      setError(
        error.response?.data?.message ||
        "Unable to create your account. Please try again."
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
            <span className="auth-eyebrow">WELCOME TO YOUR CAMPUS</span>
            <h1>Create your account.</h1>
            <p>Everything happening on campus, all in one place.</p>
          </div>

          <form className="auth-form" onSubmit={handleSubmit}>
            <div className="auth-field">
              <label htmlFor="signup-name">Full Name</label>
              <div className="auth-input">
                <UserRound size={18} />
                <input
                  id="signup-name"
                  type="text"
                  name="name"
                  placeholder="Enter your full name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="auth-field">
              <label htmlFor="signup-email">Email Address</label>
              <div className="auth-input">
                <Mail size={18} />
                <input
                  id="signup-email"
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
              <label htmlFor="signup-id">Student ID</label>
              <div className="auth-input">
                <GraduationCap size={18} />
                <input
                  id="signup-id"
                  type="text"
                  name="studentId"
                  placeholder="e.g. CC-2026-00124"
                  value={formData.studentId}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="auth-field">
              <label htmlFor="signup-password">Password</label>
              <div className="auth-input">
                <Lock size={18} />
                <input
                  id="signup-password"
                  type="password"
                  name="password"
                  placeholder="Create a password"
                  value={formData.password}
                  onChange={handleChange}
                  minLength={6}
                  required
                />
              </div>
            </div>

            <div className="auth-field">
              <label htmlFor="signup-confirm">Confirm Password</label>
              <div className="auth-input">
                <Lock size={18} />
                <input
                  id="signup-confirm"
                  type="password"
                  name="confirmPassword"
                  placeholder="Confirm your password"
                  value={formData.confirmPassword}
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
              Create Account
              <ArrowRight size={18} />
            </button>
          </form>

          <div className="auth-switch">
            Already have an account?
            <Link to="/login"> Sign in</Link>
          </div>
        </section>

        <p className="auth-footer">
          © 2026 CampusConnect. Built for campus life.
        </p>
      </div>
    </main>
  );
}

export default Signup;
