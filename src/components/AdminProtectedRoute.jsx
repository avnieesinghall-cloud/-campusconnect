import { useEffect, useState } from "react";
import { Navigate, Outlet } from "react-router-dom";
import api from "../lib/api";

export default function AdminProtectedRoute() {
  const [status, setStatus] = useState("checking");

  useEffect(() => {
    let active = true;

    const validateSession = async () => {
      const token = localStorage.getItem("campusconnectToken");

      if (!token) {
        localStorage.removeItem("campusconnectSession");
        localStorage.removeItem("campusconnectAdminSession");
        if (active) setStatus("unauthenticated");
        return;
      }

      try {
        const response = await api.get("/auth/me");

        if (!active) return;

        const user = response.data.user;

        if (!user || user.role !== "admin" || user.status !== "active") {
          throw new Error("Invalid administrator session.");
        }

        localStorage.setItem("campusconnectSession", JSON.stringify(user));
        localStorage.removeItem("campusconnectAdminSession");
        setStatus("authenticated");
      } catch {
        localStorage.removeItem("campusconnectToken");
        localStorage.removeItem("campusconnectSession");
        localStorage.removeItem("campusconnectAdminSession");

        if (active) setStatus("unauthenticated");
      }
    };

    validateSession();
    window.addEventListener("storage", validateSession);

    return () => {
      active = false;
      window.removeEventListener("storage", validateSession);
    };
  }, []);

  if (status === "checking") {
    return (
      <div style={{
        minHeight: "100vh",
        display: "grid",
        placeItems: "center",
        color: "#17243B"
      }}>
        Verifying administrator session...
      </div>
    );
  }

  if (status === "unauthenticated") {
    return <Navigate to="/admin-login" replace />;
  }

  return <Outlet />;
}