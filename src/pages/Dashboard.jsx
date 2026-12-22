
import { useEffect, useState } from "react";
import { NavLink, Link } from "react-router-dom";
import {
  LayoutDashboard,
  CalendarDays,
  BriefcaseBusiness,
  ClipboardList,
  Ticket,
  LifeBuoy,
  Search,
  Bell,
  ArrowUpRight,
  ArrowRight,
  MapPin,
  Clock,
  Users,
  TrendingUp,
  Menu,
  X,
  ChevronRight,
  QrCode,
  GraduationCap,
  Sparkles,
  CheckCircle2,
  Zap,
  CalendarCheck,
  Settings,
} from "lucide-react";

import {
  getRecommendedEvents,
  getRecommendedPlacements,
  getRecommendationSummary,
} from "../utils/recommendationEngine";

import "./Dashboard.css";

const events = [
  {
    id: 1,
    title: "HackTheFuture 2026",
    category: "HACKATHON",
    date: "20 DEC",
    time: "09:00 AM",
    location: "Innovation Lab",
    attendees: 128,
    image:
      "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?w=700",
    color: "blue",
  },
  {
    id: 2,
    title: "TechVerse 3.0",
    category: "TECH FEST",
    date: "23 DEC",
    time: "10:30 AM",
    location: "Main Auditorium",
    attendees: 246,
    image:
      "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=700",
    color: "purple",
  },
  {
    id: 3,
    title: "Design Thinking Workshop",
    category: "WORKSHOP",
    date: "26 DEC",
    time: "11:00 AM",
    location: "Seminar Hall",
    attendees: 84,
    image:
      "https://images.unsplash.com/photo-1552664730-d307ca884978?w=700",
    color: "orange",
  },
];

const placements = [
  {
    id: 1,
    company: "Google",
    role: "Software Engineering Intern",
    eligibility: "8.0+ CGPA",
    deadline: "22 Dec 2026",
    package: "₹45 LPA",
    initials: "G",
    color: "google",
  },
  {
    id: 2,
    company: "Microsoft",
    role: "Frontend Developer Intern",
    eligibility: "7.5+ CGPA",
    deadline: "25 Dec 2026",
    package: "₹32 LPA",
    initials: "M",
    color: "microsoft",
  },
  {
    id: 3,
    company: "Adobe",
    role: "Product Engineering Intern",
    eligibility: "7.0+ CGPA",
    deadline: "28 Dec 2026",
    package: "₹28 LPA",
    initials: "A",
    color: "adobe",
  },
];

const activities = [
  {
    id: 1,
    title: "Registered for HackTheFuture",
    detail: "Your registration has been confirmed.",
    time: "Today, 10:42 AM",
    icon: CalendarCheck,
    color: "blue",
  },
  {
    id: 2,
    title: "Microsoft placement drive announced",
    detail: "A new internship opportunity is available.",
    time: "Yesterday, 04:20 PM",
    icon: BriefcaseBusiness,
    color: "purple",
  },
  {
    id: 3,
    title: "TechVerse registration confirmed",
    detail: "You're officially on the attendee list.",
    time: "Yesterday, 11:15 AM",
    icon: CheckCircle2,
    color: "green",
  },
];

const stats = [
  {
    label: "Events registered",
    value: "08",
    change: "+2 this week",
    description: "Across 4 societies",
    icon: CalendarDays,
    color: "blue",
  },
  {
    label: "Active applications",
    value: "04",
    change: "+1 new",
    description: "Placement opportunities",
    icon: BriefcaseBusiness,
    color: "purple",
  },
  {
    label: "Attendance score",
    value: "92%",
    change: "+5.2%",
    description: "This academic year",
    icon: TrendingUp,
    color: "green",
  },
  {
    label: "Campus connections",
    value: "126",
    change: "+12 new",
    description: "People in your network",
    icon: Users,
    color: "orange",
  },
];

function Dashboard() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notificationOpen, setNotificationOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);

  // Load the saved student profile.
  const [studentProfile, setStudentProfile] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem("ccStudentFullProfile") || "{}"
      );
    } catch {
      return {};
    }
  });

  // Synchronize the Dashboard with My Profile.
  const syncStudentProfile = () => {
    try {
      const savedProfile = JSON.parse(
        localStorage.getItem("ccStudentFullProfile") || "{}"
      );

      setStudentProfile(
        savedProfile && typeof savedProfile === "object"
          ? savedProfile
          : {}
      );
    } catch {
      setStudentProfile({});
    }
  };

  const studentName = studentProfile.name || "Avni Singhal";
  const studentAvatar = studentProfile.avatar || "";

  const studentInitials = studentName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("") || "AS";

  // Listen for profile updates.
  useEffect(() => {
    syncStudentProfile();

    window.addEventListener(
      "campusconnect-profile-updated",
      syncStudentProfile
    );

    window.addEventListener("storage", syncStudentProfile);
    window.addEventListener("focus", syncStudentProfile);

    return () => {
      window.removeEventListener(
        "campusconnect-profile-updated",
        syncStudentProfile
      );

      window.removeEventListener("storage", syncStudentProfile);
      window.removeEventListener("focus", syncStudentProfile);
    };
  }, []);

  const [dashboardNotifications, setDashboardNotifications] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem("ccNotifications") || "[]"
      );
    } catch {
      return [];
    }
  });

  useEffect(() => {
    const syncNotifications = () => {
      try {
        const saved = JSON.parse(
          localStorage.getItem("ccNotifications") || "[]"
        );

        setDashboardNotifications(
          Array.isArray(saved) ? saved : []
        );
      } catch {
        setDashboardNotifications([]);
      }
    };

    syncNotifications();

    window.addEventListener("focus", syncNotifications);
    window.addEventListener("storage", syncNotifications);

    return () => {
      window.removeEventListener("focus", syncNotifications);
      window.removeEventListener("storage", syncNotifications);
    };
  }, []);

  const unreadNotifications = dashboardNotifications.filter(
    (item) => !item.read
  );

  const latestNotifications = dashboardNotifications.slice(0, 3);

  const [search, setSearch] = useState("");

  const [smartMatches, setSmartMatches] = useState(() => ({
    events: getRecommendedEvents(3),
    placements: getRecommendedPlacements(3),
    summary: getRecommendationSummary(),
  }));

  useEffect(() => {
    const refreshMatches = () => {
      setSmartMatches({
        events: getRecommendedEvents(3),
        placements: getRecommendedPlacements(3),
        summary: getRecommendationSummary(),
      });
    };

    refreshMatches();

    window.addEventListener("storage", refreshMatches);
    window.addEventListener("focus", refreshMatches);

    window.addEventListener(
      "campusconnect-profile-updated",
      refreshMatches
    );

    return () => {
      window.removeEventListener("storage", refreshMatches);
      window.removeEventListener("focus", refreshMatches);

      window.removeEventListener(
        "campusconnect-profile-updated",
        refreshMatches
      );
    };
  }, []);

  const closeSidebar = () => setSidebarOpen(false);

  const navItems = [
    {
      label: "Overview",
      path: "/",
      icon: LayoutDashboard,
    },
    {
      label: "Events",
      path: "/events",
      icon: CalendarDays,
      count: "4",
    },
    {
      label: "Placements",
      path: "/placements",
      icon: BriefcaseBusiness,
    },
    {
      label: "My Applications",
      path: "/applications",
      icon: ClipboardList,
    },
    {
      label: "Notifications",
      path: "/notifications",
      icon: Bell,
    },
    {
      label: "Placement Prep",
      path: "/placement-prep",
      icon: GraduationCap,
    },
    {
      label: "My Passes",
      path: "/passes",
      icon: Ticket,
    },
  ];

  return (
    <div className="dashboard-shell">
      {sidebarOpen && (
        <div
          className="sidebar-backdrop"
          onClick={closeSidebar}
        />
      )}

      {/* SIDEBAR */}
      <aside className={`sidebar ${sidebarOpen ? "sidebar-open" : ""}`}>
        <div className="sidebar-brand">
          <div className="brand-icon">
            <GraduationCap size={23} />
          </div>

          <div className="brand-text">
            <h2>campusconnect</h2>
            <span>CAMPUS, CONNECTED.</span>
          </div>

          <button
            className="mobile-close"
            onClick={closeSidebar}
            aria-label="Close menu"
          >
            <X size={21} />
          </button>
        </div>

        <div className="sidebar-section">
          <p className="sidebar-label">WORKSPACE</p>

          <nav className="sidebar-nav">
            {navItems.map((item) => {
              const Icon = item.icon;

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === "/"}
                  onClick={closeSidebar}
                  className={({ isActive }) =>
                    `sidebar-link ${isActive ? "active" : ""}`
                  }
                >
                  <Icon size={19} strokeWidth={1.8} />

                  <span>{item.label}</span>

                  {item.count && (
                    <span className="nav-count">{item.count}</span>
                  )}

                  {item.path === "/" && (
                    <span className="active-dot" />
                  )}
                </NavLink>
              );
            })}
          </nav>
        </div>

        <div className="sidebar-help">
          <div className="help-icon">
            <LifeBuoy size={20} />
          </div>

          <h4>Need a hand?</h4>
          <p>We're here to make your campus journey easier.</p>

          <button
            className="help-button"
            onClick={() =>
              window.alert("Support section coming soon!")
            }
          >
            Get support <ArrowUpRight size={15} />
          </button>
        </div>

        <div className="sidebar-profile">
          <div className="profile-avatar">
            {studentAvatar ? (
              <img src={studentAvatar} alt={studentName} />
            ) : (
              studentInitials
            )}
          </div>

          <div className="profile-details">
            <strong>{studentName}</strong>
            <span>Student · CSE</span>
          </div>

          <button
            className="profile-settings"
            aria-label="Profile settings"
            onClick={() =>
              window.alert("Profile settings coming soon!")
            }
          >
            <Settings size={18} />
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="dashboard-main">
        {/* TOPBAR */}
        <header className="dashboard-topbar">
          <div className="topbar-left">
            <button
              className="menu-toggle"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
            >
              <Menu size={22} />
            </button>

            <div className="breadcrumb">
              <span>Workspace</span>
              <ChevronRight size={15} />
              <strong>Overview</strong>
            </div>
          </div>

          <div className="topbar-actions">
            <div className="search-box">
              <Search size={17} />

              <input
                type="text"
                placeholder="Search anything..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />

              <kbd>Ctrl + K</kbd>
            </div>

            <div className="notification-wrapper">
              <button
                className={`notification-button ${
                  notificationOpen ? "notification-active" : ""
                }`}
                onClick={() => setNotificationOpen(!notificationOpen)}
                aria-label="Notifications"
              >
                <Bell size={19} />

                {unreadNotifications.length > 0 && (
                  <span className="notification-dot" />
                )}
              </button>

              {notificationOpen && (
                <div className="notification-dropdown">
                  <div className="notification-heading">
                    <strong>Notifications</strong>
                    <span>{unreadNotifications.length} new</span>
                  </div>

                  {latestNotifications.length > 0 ? (
                    latestNotifications.map((item) => (
                      <Link
                        to="/notifications"
                        className="notification-item"
                        key={item.id}
                        onClick={() => setNotificationOpen(false)}
                      >
                        <div
                          className={`notification-icon ${
                            item.type === "placements"
                              ? "blue"
                              : item.type === "events"
                                ? "purple"
                                : "orange"
                          }`}
                        >
                          {item.type === "placements" ? (
                            <BriefcaseBusiness size={17} />
                          ) : (
                            <CalendarDays size={17} />
                          )}
                        </div>

                        <div>
                          <strong>{item.title}</strong>
                          <p>{item.message}</p>
                          <span>
                            {item.date
                              ? new Date(item.date).toLocaleString()
                              : "Recently"}
                          </span>
                        </div>
                      </Link>
                    ))
                  ) : (
                    <div className="notification-item">
                      <div>
                        <strong>You're all caught up!</strong>
                        <p>No notifications available right now.</p>
                      </div>
                    </div>
                  )}

                  <Link
                    to="/notifications"
                    className="notification-view-all"
                    onClick={() => setNotificationOpen(false)}
                  >
                    View all notifications <ArrowRight size={15} />
                  </Link>
                </div>
              )}
            </div>

            {/* PROFILE DROPDOWN */}
            <div className="profile-menu-wrapper">
              <button
                type="button"
                className="topbar-avatar"
                onClick={() => {
                  setProfileMenuOpen((previous) => !previous);
                  setNotificationOpen(false);
                }}
                aria-label="Open profile menu"
                aria-expanded={profileMenuOpen}
              >
                {studentAvatar ? (
                  <img src={studentAvatar} alt={studentName} />
                ) : (
                  studentInitials
                )}
              </button>

              {profileMenuOpen && (
                <div className="profile-dropdown">
                  <div className="profile-dropdown-header">
                    <div className="profile-dropdown-avatar">
                      {studentAvatar ? (
                        <img src={studentAvatar} alt={studentName} />
                      ) : (
                        studentInitials
                      )}
                    </div>

                    <div className="profile-dropdown-user">
                      <strong>{studentName}</strong>
                      <span>Student · CSE</span>
                    </div>
                  </div>

                  <div className="profile-dropdown-divider" />

                  <Link
                    to="/profile"
                    className="profile-dropdown-item"
                    onClick={() => setProfileMenuOpen(false)}
                  >
                    <Users size={17} />
                    <span>My Profile</span>
                    <ArrowUpRight
                      size={15}
                      className="profile-dropdown-arrow"
                    />
                  </Link>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* PAGE CONTENT */}
        <div className="dashboard-content">
          {/* WELCOME */}
          <section className="welcome-section">
            <div>
              <div className="welcome-eyebrow">
                <Sparkles size={15} />
                YOUR CAMPUS, YOUR WORLD
              </div>

              <h1>
                Hey {studentName.split(" ")[0]}, what's your next big move? <span>✦</span>
              </h1>

              <p>
                Here's what's going on around your campus today.
                Let's make it count.
              </p>
            </div>

            <div className="date-display">
              <CalendarDays size={17} />
              <span>December 2026</span>
            </div>
          </section>

          {/* HERO BANNER */}
          <section className="hero-banner">
            <div className="hero-content">
              <div className="hero-tag">
                <Zap size={14} />
                THE FUTURE STARTS HERE
              </div>

              <h2>
                Make your campus
                <br />
                experience <span>count.</span>
              </h2>

              <p>
                Discover events, explore career opportunities and
                connect with the people shaping your future.
              </p>

              <Link to="/events" className="hero-button">
                Explore campus events
                <ArrowRight size={17} />
              </Link>
            </div>

            <div className="hero-visual">
              <div className="hero-orbit orbit-one" />
              <div className="hero-orbit orbit-two" />

              <div className="hero-floating-card floating-card-one">
                <div className="floating-icon">
                  <CalendarDays size={19} />
                </div>

                <div>
                  <strong>20 DEC</strong>
                  <span>Next big event</span>
                </div>
              </div>

              <div className="hero-center-icon">
                <GraduationCap size={62} strokeWidth={1.4} />
              </div>

              <div className="hero-floating-card floating-card-two">
                <div className="floating-icon green">
                  <TrendingUp size={18} />
                </div>

                <div>
                  <strong>92% score</strong>
                  <span>You're doing great!</span>
                </div>
              </div>
            </div>

            <div className="hero-decoration decoration-one" />
            <div className="hero-decoration decoration-two" />
          </section>

          {/* STATS */}
          <section className="stats-grid">
            {stats.map((stat) => {
              const Icon = stat.icon;

              return (
                <article className="stat-card" key={stat.label}>
                  <div className="stat-card-top">
                    <div className={`stat-icon ${stat.color}`}>
                      <Icon size={20} />
                    </div>

                    <span className="stat-change">
                      <TrendingUp size={13} />
                      {stat.change}
                    </span>
                  </div>

                  <h3>{stat.value}</h3>
                  <p className="stat-label">{stat.label}</p>

                  <span className="stat-description">
                    {stat.description}
                  </span>
                </article>
              );
            })}
          </section>

          {/* SMART MATCHES */}
          <section className="smart-matches-section">
            <div className="section-heading">
              <div>
                <span className="section-eyebrow">
                  POWERED BY YOUR PROFILE
                </span>

                <h2>
                  Picked just for you <Sparkles size={21} />
                </h2>

                <p>
                  Personalized opportunities based on your skills and
                  academic profile.
                </p>
              </div>

              <div className="smart-match-count">
                <Sparkles size={15} />
                {smartMatches.summary.eligiblePlacements} eligible opportunities
              </div>
            </div>

            <div className="smart-matches-grid">
              <div className="smart-match-panel">
                <div className="smart-match-panel-heading">
                  <div className="smart-match-heading-icon event">
                    <CalendarDays size={19} />
                  </div>

                  <div>
                    <h3>Events you'll love</h3>
                    <p>Discover experiences matching your interests.</p>
                  </div>
                </div>

                {smartMatches.events.length > 0 ? (
                  <div className="smart-match-list">
                    {smartMatches.events.map((event) => (
                      <article className="smart-event-card" key={event.id}>
                        <img src={event.image} alt={event.title} />

                        <div className="smart-event-info">
                          <span className="smart-match-label">
                            {event.matchScore}% MATCH
                          </span>

                          <h4>{event.title}</h4>

                          <p>
                            <Clock size={13} />

                            {event.daysUntil === 0
                              ? "Today"
                              : `In ${event.daysUntil} days`}

                            {" · "}
                            {event.category}
                          </p>
                        </div>

                        <Link
                          to="/events"
                          className="smart-match-arrow"
                          aria-label={`Explore ${event.title}`}
                        >
                          <ArrowUpRight size={17} />
                        </Link>
                      </article>
                    ))}
                  </div>
                ) : (
                  <div className="smart-match-empty">
                    No upcoming event matches yet. Check back soon!
                  </div>
                )}

                <Link to="/events" className="smart-match-footer">
                  Explore all events <ArrowRight size={15} />
                </Link>
              </div>

              <div className="smart-match-panel">
                <div className="smart-match-panel-heading">
                  <div className="smart-match-heading-icon career">
                    <BriefcaseBusiness size={19} />
                  </div>

                  <div>
                    <h3>Career opportunities</h3>
                    <p>Opportunities that meet your CGPA eligibility.</p>
                  </div>
                </div>

                {smartMatches.placements.length > 0 ? (
                  <div className="smart-match-list">
                    {smartMatches.placements.map((job) => (
                      <article className="smart-job-card" key={job.id}>
                        <div className="smart-job-company">
                          {job.initials}
                        </div>

                        <div className="smart-job-info">
                          <span className="smart-match-label">
                            {job.matchScore}% PROFILE MATCH
                          </span>

                          <h4>{job.company}</h4>
                          <p>{job.role}</p>

                          <div className="smart-job-meta">
                            <span>
                              <GraduationCap size={13} />
                              {job.cgpa.toFixed(1)} CGPA required
                            </span>

                            <span>
                              <CheckCircle2 size={13} />
                              Eligible
                            </span>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                ) : (
                  <div className="smart-match-empty">
                    Complete your academic profile to see eligible placements.
                  </div>
                )}

                <Link to="/placements" className="smart-match-footer">
                  Explore placements <ArrowRight size={15} />
                </Link>
              </div>
            </div>
          </section>

          {/* EVENTS SECTION */}
          <section className="content-section">
            <div className="section-heading">
              <div>
                <span className="section-eyebrow">DON'T MISS OUT</span>
                <h2>Happening around campus</h2>
                <p>Experiences worth showing up for.</p>
              </div>

              <Link to="/events" className="view-all-link">
                View all events <ArrowRight size={16} />
              </Link>
            </div>

            <div className="events-grid">
              {events.map((event) => (
                <article className="event-card" key={event.id}>
                  <div className="event-image">
                    <img src={event.image} alt={event.title} />

                    <span className={`event-category ${event.color}`}>
                      {event.category}
                    </span>

                    <div className="event-date">
                      <strong>{event.date.split(" ")[0]}</strong>
                      <span>{event.date.split(" ")[1]}</span>
                    </div>
                  </div>

                  <div className="event-info">
                    <h3>{event.title}</h3>

                    <div className="event-detail">
                      <Clock size={15} />
                      <span>{event.time}</span>
                    </div>

                    <div className="event-detail">
                      <MapPin size={15} />
                      <span>{event.location}</span>
                    </div>

                    <div className="event-card-footer">
                      <span className="attendee-count">
                        <Users size={15} />
                        {event.attendees} attending
                      </span>

                      <Link
                        to="/events"
                        className="event-arrow"
                        aria-label={`View ${event.title}`}
                      >
                        <ArrowUpRight size={18} />
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>

          {/* LOWER GRID */}
          <section className="dashboard-lower-grid">
            {/* PLACEMENTS */}
            <div className="panel placement-panel">
              <div className="panel-heading">
                <div>
                  <span className="section-eyebrow">YOUR NEXT MOVE</span>
                  <h2>Placement opportunities</h2>
                </div>

                <Link to="/placements" className="panel-link">
                  View all <ArrowUpRight size={16} />
                </Link>
              </div>

              <div className="placement-list">
                {placements.map((job) => (
                  <article className="placement-item" key={job.id}>
                    <div className={`company-logo ${job.color}`}>
                      {job.initials}
                    </div>

                    <div className="placement-details">
                      <h3>{job.company}</h3>
                      <p>{job.role}</p>

                      <div className="placement-meta">
                        <span>
                          <GraduationCap size={13} />
                          {job.eligibility}
                        </span>

                        <span>
                          <Clock size={13} />
                          {job.deadline}
                        </span>
                      </div>
                    </div>

                    <div className="placement-package">
                      <strong>{job.package}</strong>
                      <span>Package</span>
                    </div>
                  </article>
                ))}
              </div>
            </div>

            {/* ACTIVITY */}
            <div className="panel activity-panel">
              <div className="panel-heading">
                <div>
                  <span className="section-eyebrow">YOUR CAMPUS TRAIL</span>
                  <h2>Recent activity</h2>
                </div>

                <button
                  className="more-button"
                  aria-label="More activity options"
                  onClick={() =>
                    window.alert("Activity history coming soon!")
                  }
                >
                  •••
                </button>
              </div>

              <div className="activity-list">
                {activities.map((activity) => {
                  const Icon = activity.icon;

                  return (
                    <div className="activity-item" key={activity.id}>
                      <div className={`activity-icon ${activity.color}`}>
                        <Icon size={17} />
                      </div>

                      <div className="activity-details">
                        <strong>{activity.title}</strong>
                        <p>{activity.detail}</p>
                        <span>{activity.time}</span>
                      </div>
                    </div>
                  );
                })}
              </div>

              <button
                className="activity-footer"
                onClick={() =>
                  window.alert("Full activity history coming soon!")
                }
              >
                View activity history <ArrowRight size={15} />
              </button>
            </div>
          </section>

          {/* CAMPUS ID */}
          <section className="campus-id-banner">
            <div className="campus-id-content">
              <div className="campus-id-icon">
                <Ticket size={22} />
              </div>

              <div>
                <span>YOUR DIGITAL IDENTITY</span>
                <h2>Your campus pass, always with you.</h2>

                <p>
                  One pass for your campus events, registrations and
                  experiences.
                </p>
              </div>
            </div>

            <div className="digital-pass">
              <div className="pass-top">
                <div className="pass-brand">
                  <GraduationCap size={18} />
                  <span>CAMPUS ID</span>
                </div>

                <span className="pass-year">
                  CC · 2026 · 00124
                </span>
              </div>

              <div className="pass-body">
                <div className="pass-avatar">
                  {studentAvatar ? (
                    <img src={studentAvatar} alt={studentName} />
                  ) : (
                    studentInitials
                  )}
                </div>

                <div className="pass-user">
                  <strong>{studentName.toUpperCase()}</strong>

                  <span>STUDENT · COMPUTER SCIENCE</span>

                  <span className="pass-status">
                    <span />
                    ACTIVE
                  </span>
                </div>

                <div className="pass-qr">
                  <QrCode size={42} />
                </div>
              </div>

              <Link to="/passes" className="pass-link">
                View my passes <ArrowUpRight size={15} />
              </Link>
            </div>
          </section>

          {/* FOOTER */}
          <footer className="dashboard-footer">
            <span>
              © 2026 CampusConnect. Built for campus life.
            </span>

            <span className="footer-love">
              Made with <span>♥</span> for students.
            </span>
          </footer>
        </div>
      </main>
    </div>
  );
}

export default Dashboard;

