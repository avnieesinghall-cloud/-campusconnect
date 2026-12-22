import { useEffect, useState } from "react";
import { Navigate, Outlet } from "react-router-dom";
import api from "../lib/api";

function ProtectedRoute() {
  const [status, setStatus] = useState("checking");

  useEffect(() => {
    let active = true;

    const validateSession = async () => {
      const token = localStorage.getItem("campusconnectToken");

      if (!token) {
        localStorage.removeItem("campusconnectSession");
        if (active) setStatus("unauthenticated");
        return;
      }

      try {
        const response = await api.get("/auth/me");

        if (!active) return;

        const user = response.data.user;

        if (!user || user.role !== "student" || user.status !== "active") {
          throw new Error("Invalid student session.");
        }

        localStorage.setItem("campusconnectSession", JSON.stringify(user));
        setStatus("authenticated");
      } catch {
        localStorage.removeItem("campusconnectToken");
        localStorage.removeItem("campusconnectSession");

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
        Verifying your session...
      </div>
    );
  }

  if (status === "unauthenticated") {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}

export default ProtectedRoute;