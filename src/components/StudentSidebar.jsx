
import { useState } from "react";
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  CalendarDays,
  BriefcaseBusiness,
  ClipboardList,
  GraduationCap,
  Ticket,
  LifeBuoy,
  ArrowUpRight,
  Settings,
  Menu,
  X,
} from "lucide-react";

import "./StudentSidebar.css";
import { useStudentProfile } from "../hooks/useStudentProfile";

const navItems = [
  { label: "Overview", path: "/", icon: LayoutDashboard },
  { label: "Events", path: "/events", icon: CalendarDays, count: "4" },
  { label: "Placements", path: "/placements", icon: BriefcaseBusiness },
  { label: "My Applications", path: "/applications", icon: ClipboardList },
  { label: "Placement Prep", path: "/placement-prep", icon: GraduationCap },
  { label: "My Passes", path: "/passes", icon: Ticket },
];

function StudentSidebar() {
  const { profile, initials } = useStudentProfile();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const closeSidebar = () => setSidebarOpen(false);

  return (
    <>
      {sidebarOpen && (
        <div className="student-sidebar-backdrop" onClick={closeSidebar} />
      )}

      <button
        className="student-mobile-menu"
        onClick={() => setSidebarOpen(true)}
        aria-label="Open student navigation"
      >
        <Menu size={22} />
      </button>

      <aside className={`student-sidebar ${sidebarOpen ? "student-sidebar-open" : ""}`}>
        <div className="student-sidebar-brand">
          <div className="student-brand-icon">
            <GraduationCap size={23} />
          </div>

          <div>
            <h2>campusconnect</h2>
            <span>CAMPUS, CONNECTED.</span>
          </div>

          <button
            className="student-sidebar-close"
            onClick={closeSidebar}
            aria-label="Close menu"
          >
            <X size={20} />
          </button>
        </div>

        <div className="student-sidebar-section">
          <p className="student-sidebar-label">WORKSPACE</p>

          <nav className="student-sidebar-nav">
            {navItems.map((item) => {
              const Icon = item.icon;

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === "/"}
                  onClick={closeSidebar}
                  className={({ isActive }) =>
                    `student-sidebar-link ${isActive ? "active" : ""}`
                  }
                >
                  <Icon size={19} strokeWidth={1.8} />
                  <span>{item.label}</span>

                  {item.count && (
                    <span className="student-nav-count">{item.count}</span>
                  )}
                </NavLink>
              );
            })}
          </nav>
        </div>

        <div className="student-sidebar-help">
          <div className="student-help-icon">
            <LifeBuoy size={20} />
          </div>

          <h4>Need a hand?</h4>
          <p>We're here to make your campus journey easier.</p>

          <NavLink
            to="/help"
            onClick={closeSidebar}
            className="student-help-button"
          >
            Get support <ArrowUpRight size={15} />
          </NavLink>
        </div>

        <div className="student-sidebar-profile">
          <div className="student-profile-avatar">
  {profile.avatar ? (
    <img src={profile.avatar} alt={profile.name} />
  ) : (
    initials
  )}
</div>

          <div className="student-profile-details">
            <strong>{profile.name}</strong>
            <span>Student Â· {profile.course}</span>
          </div>

          <NavLink
            to="/profile"
            className="student-profile-settings"
            aria-label="Open profile"
            onClick={closeSidebar}
          >
            <Settings size={18} />
          </NavLink>
        </div>
      </aside>
    </>
  );
}

export default StudentSidebar;


