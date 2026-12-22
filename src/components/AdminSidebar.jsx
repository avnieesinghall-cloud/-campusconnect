
import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  CalendarDays,
  BriefcaseBusiness,
  Users,
  FileText,
  LogOut,
  GraduationCap,
  ShieldCheck,
  Megaphone
} from "lucide-react";

import "./AdminSidebar.css";

export default function AdminSidebar() {
  const navigate = useNavigate();

  const logout = () => {
    localStorage.removeItem("campusconnectToken");
    localStorage.removeItem("campusconnectSession");
    localStorage.removeItem("campusconnectAdminSession");
    navigate("/admin-login");
  };

  const links = [
    { to: "/admin", label: "Overview", icon: LayoutDashboard, end: true },
    { to: "/admin/events", label: "Events", icon: CalendarDays },
    { to: "/admin/placements", label: "Placements", icon: BriefcaseBusiness },
    { to: "/admin/applications", label: "Applications", icon: FileText },
    { to: "/admin/students", label: "Students", icon: Users },
    { to: "/admin/announcements", label: "Announcements", icon: Megaphone }
  ];

  return (
    <aside className="admin-sidebar">
      <div className="admin-brand">
        <div className="admin-brand-icon">
          <GraduationCap size={25} />
        </div>

        <div>
          <strong>CampusConnect</strong>
          <span>ADMIN CONSOLE</span>
        </div>
      </div>

      <div className="admin-menu-label">WORKSPACE</div>

      <nav className="admin-nav">
        {links.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              isActive ? "admin-nav-link active" : "admin-nav-link"
            }
          >
            <Icon size={19} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="admin-sidebar-bottom">
        <div className="admin-secure-note">
          <ShieldCheck size={19} />
          <div>
            <strong>Admin workspace</strong>
            <span>Management portal</span>
          </div>
        </div>

        <button className="admin-logout" onClick={logout}>
          <LogOut size={18} />
          Sign out
        </button>
      </div>
    </aside>
  );
}

