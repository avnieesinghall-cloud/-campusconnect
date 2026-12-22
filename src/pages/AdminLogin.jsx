import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { GraduationCap, ShieldCheck, ArrowLeft, LockKeyhole } from "lucide-react";
import "./AdminLogin.css";
import api from "../lib/api";

export default function AdminLogin() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      const response = await api.post("/auth/admin-login", {
        email: email.trim(),
        password,
      });

      const { token, user } = response.data;

      if (!token || user?.role !== "admin" || user?.status !== "active") {
        throw new Error("This account does not have active administrator access.");
      }

      localStorage.setItem("campusconnectToken", token);
      localStorage.setItem("campusconnectSession", JSON.stringify(user));
      localStorage.removeItem("campusconnectAdminSession");

      navigate("/admin", { replace: true });
    } catch (error) {
      setError(
        error.response?.data?.message ||
        error.message ||
        "Unable to sign in. Please check your details."
      );
    }
  };

  return (
    <main className="admin-login-page">
      <div className="admin-login-decoration decoration-one" />
      <div className="admin-login-decoration decoration-two" />
      <section className="admin-login-card">
        <div className="admin-login-logo"><GraduationCap size={28} /></div>
        <div className="admin-login-kicker"><ShieldCheck size={14} /> SECURE ADMIN ACCESS</div>
        <h1>Welcome back.</h1>
        <p className="admin-login-subtitle">Sign in to manage your CampusConnect workspace.</p>
        <form onSubmit={handleSubmit}>
          <label>Admin email</label>
          <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="admin@campusconnect.com" required />
          <label>Password</label>
          <div className="admin-password-wrap">
            <LockKeyhole size={16} />
            <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Enter your password" required />
          </div>
          {error && <div className="admin-login-error">{error}</div>}
          <button className="admin-login-submit" type="submit">Access dashboard <span>→</span></button>
        </form>
        <div className="admin-login-note">Authorized administrators only.</div>
        <Link to="/login" className="admin-back-link"><ArrowLeft size={14} /> Back to student login</Link>
      </section>
    </main>
  );
}
