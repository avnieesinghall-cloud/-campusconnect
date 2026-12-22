
import { useEffect, useMemo, useState } from "react";
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  CalendarDays,
  BriefcaseBusiness,
  ClipboardList,
  Ticket,
  LifeBuoy,
  Search,
  Bell,
  Menu,
  X,
  ArrowUpRight,
  Clock3,
  CheckCircle2,
  FileText,
  Building2,
  MapPin,
  Calendar,
  IndianRupee,
  ChevronRight,
  MoreHorizontal,
  Filter,
  Sparkles,
  AlertCircle,
  Trash2,
  Video,
  Download,
  ExternalLink,
  GraduationCap,
} from "lucide-react";
import "./Applications.css";
import { useStudentProfile } from "../hooks/useStudentProfile";

const STORAGE_KEY = "ccPlacementApplications";

const statusOptions = [
  "All",
  "Pending",
  "Applied",
  "Under Review",
  "Shortlisted",
  "Selected",
  "Rejected",
  "Withdrawn",
];

function readApplications() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    const parsed = saved ? JSON.parse(saved) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.error("Could not read applications:", error);
    return [];
  }
}

function formatDate(date) {
  if (!date) return "â€”";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return String(date);

  return parsed.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatTime(time) {
  if (!time) return "";

  const [hours, minutes] = time.split(":");
  const date = new Date();
  date.setHours(Number(hours), Number(minutes));

  return date.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

function getStatusClass(status) {
  return String(status || "Pending")
    .toLowerCase()
    .replace(/\s+/g, "-");
}

function getApplicationStatus(application) {
  return application.status || "Pending";
}

function buildTimeline(application) {
  const status = getApplicationStatus(application);
  const appliedDate = formatDate(application.appliedAt);

  const timeline = [
    {
      title: "Application submitted",
      date: appliedDate,
      done: true,
    },
    {
      title: "Application reviewed",
      date:
        status === "Pending" || status === "Applied"
          ? "Awaiting review"
          : "Completed",
      done: !["Pending", "Applied"].includes(status),
    },
    {
      title:
        status === "Rejected"
          ? "Application not shortlisted"
          : status === "Selected"
          ? "Successfully selected"
          : "Shortlisting decision",
      date:
        ["Shortlisted", "Selected", "Rejected"].includes(status)
          ? "Decision updated"
          : "Pending",
      done: ["Shortlisted", "Selected", "Rejected"].includes(status),
    },
  ];

  if (application.interviewDate) {
    timeline.push({
      title: application.interviewRound || "Interview scheduled",
      date: `${formatDate(application.interviewDate)}${
        application.interviewTime
          ? ` Â· ${formatTime(application.interviewTime)}`
          : ""
      }`,
      done: true,
    });
  } else if (
    status === "Shortlisted" ||
    status === "Selected"
  ) {
    timeline.push({
      title: "Interview / next round",
      date: "Awaiting schedule",
      done: false,
    });
  }

  return timeline;
}

function normalizeApplication(application) {
  return {
    ...application,
    id: application.id || application.jobId || application.placementId,
    company: application.company || "Unknown Company",
    role: application.role || "Position not specified",
    type: application.type || "Placement",
    location: application.location || "Not specified",
    package: application.package || "Not specified",
    appliedOn: formatDate(application.appliedAt),
    status: getApplicationStatus(application),
    description:
      application.description ||
      `Your application for ${application.role || "this position"} at ${
        application.company || "this company"
      } has been submitted successfully.`,
    skills: Array.isArray(application.skills)
      ? application.skills
      : [],
    timeline: buildTimeline(application),
    logo: (application.company || "C").charAt(0).toUpperCase(),
    logoColor: "#6258dc",
  };
}

function Applications() {
  const { profile, initials } = useStudentProfile();
  const [storedApplications, setStoredApplications] = useState(
    readApplications
  );

  const [activeFilter, setActiveFilter] = useState("All");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedApplication, setSelectedApplication] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showWithdrawn, setShowWithdrawn] = useState(false);
  const [notice, setNotice] = useState("");

  // Refresh when the admin changes an application in another tab.
  useEffect(() => {
    const refreshApplications = () => {
      setStoredApplications(readApplications());
    };

    window.addEventListener("focus", refreshApplications);
    window.addEventListener("storage", refreshApplications);

    return () => {
      window.removeEventListener("focus", refreshApplications);
      window.removeEventListener("storage", refreshApplications);
    };
  }, []);

  const applications = useMemo(
    () => storedApplications.map(normalizeApplication),
    [storedApplications]
  );

  const filteredApplications = useMemo(() => {
    return applications.filter((application) => {
      const matchesStatus =
        activeFilter === "All" ||
        application.status === activeFilter;

      const search = searchTerm.toLowerCase();

      const matchesSearch = [
        application.company,
        application.role,
        application.location,
        application.studentName,
      ].some((value) =>
        String(value || "").toLowerCase().includes(search)
      );

      return matchesStatus && matchesSearch;
    });
  }, [applications, activeFilter, searchTerm]);

  const activeApplications = applications.filter(
    (application) => application.status !== "Withdrawn"
  );

  const stats = [
    {
      label: "Total applications",
      value: activeApplications.length,
      icon: FileText,
      color: "blue",
      description: "Your placement activity",
    },
    {
      label: "Under review",
      value: activeApplications.filter(
        (application) =>
          application.status === "Pending" ||
          application.status === "Applied" ||
          application.status === "Under Review"
      ).length,
      icon: Clock3,
      color: "orange",
      description: "Waiting for an update",
    },
    {
      label: "Shortlisted",
      value: activeApplications.filter(
        (application) => application.status === "Shortlisted"
      ).length,
      icon: Sparkles,
      color: "purple",
      description: "Moving to the next round",
    },
    {
      label: "Selected",
      value: activeApplications.filter(
        (application) => application.status === "Selected"
      ).length,
      icon: CheckCircle2,
      color: "green",
      description: "Offers received",
    },
  ];

  const handleWithdraw = (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to withdraw this application?"
    );

    if (!confirmed) return;

    const updatedApplications = readApplications().map((application) =>
      application.id === id
        ? {
            ...application,
            status: "Withdrawn",
            withdrawnAt: new Date().toISOString(),
          }
        : application
    );

    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(updatedApplications)
      );

      setStoredApplications(updatedApplications);
      setSelectedApplication(null);
      setNotice("Application withdrawn successfully.");

      window.setTimeout(() => setNotice(""), 3000);
    } catch (error) {
      console.error("Could not withdraw application:", error);
      alert("Unable to withdraw this application. Please try again.");
    }
  };

  const handleView = (application) => {
    setSelectedApplication(application);
  };

  const visibleApplications = showWithdrawn
    ? filteredApplications
    : filteredApplications.filter(
        (application) => application.status !== "Withdrawn"
      );

  const selectedRawApplication = selectedApplication
    ? storedApplications.find(
        (application) => application.id === selectedApplication.id
      )
    : null;

  return (
    <div className="applications-layout">
      {sidebarOpen && (
        <div
          className="applications-backdrop"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        className={`applications-sidebar ${
          sidebarOpen ? "sidebar-open" : ""
        }`}
      >
        <div className="applications-brand">
          <div className="brand-symbol"><GraduationCap size={23} /></div>
          <div>
            <h2>campusconnect</h2>
            <span>CAMPUS, CONNECTED.</span>
          </div>
          <button
            className="mobile-close"
            onClick={() => setSidebarOpen(false)}
          >
            <X size={19} />
          </button>
        </div>

        <div className="sidebar-section-label">WORKSPACE</div>

        <nav className="applications-nav">
          <NavLink to="/" end onClick={() => setSidebarOpen(false)}>
            <LayoutDashboard size={19} />
            <span>Overview</span>
          </NavLink>

          <NavLink to="/events" onClick={() => setSidebarOpen(false)}>
            <CalendarDays size={19} />
            <span>Events</span>
            <span className="nav-count">4</span>
          </NavLink>

          <NavLink to="/placements" onClick={() => setSidebarOpen(false)}>
            <BriefcaseBusiness size={19} />
            <span>Placements</span>
          </NavLink>

          <NavLink
            to="/applications"
            onClick={() => setSidebarOpen(false)}
          >
            <ClipboardList size={19} />
            <span>My Applications</span>
          </NavLink>
          <NavLink to="/placement-prep" onClick={() => setSidebarOpen(false)}>
            <GraduationCap size={19} />
            <span>Placement Prep</span>
          </NavLink>

          <NavLink to="/passes" onClick={() => setSidebarOpen(false)}>
            <Ticket size={19} />
            <span>My Passes</span>
          </NavLink>
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-help">
            <div className="help-icon">
              <LifeBuoy size={18} />
            </div>
            <div>
              <strong>Need a hand?</strong>
              <p>We're here to help.</p>
            </div>
            <ChevronRight size={16} />
          </div>

          <div className="sidebar-profile">
            <div className="profile-avatar">
  {profile.avatar ? (
    <img src={profile.avatar} alt={profile.name} />
  ) : (
    initials
  )}
</div>
            <div className="profile-info">
              <strong>{profile.name}</strong>
              <span>Student Â· {profile.course}</span>
            </div>
            <MoreHorizontal size={20} />
          </div>
        </div>
      </aside>

      <main className="applications-main">
        <header className="applications-topbar">
          <div className="topbar-left">
            <button
              className="mobile-menu"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu size={21} />
            </button>
            <div className="breadcrumb">
              <span>Workspace</span>
              <ChevronRight size={15} />
              <strong>My Applications</strong>
            </div>
          </div>

          <div className="topbar-right">
            <span className="semester-label">DECEMBER 2026</span>
            <button className="notification-button">
              <Bell size={19} />
              <span />
            </button>
            <div className="topbar-avatar">
  {profile.avatar ? (
    <img src={profile.avatar} alt={profile.name} />
  ) : (
    initials
  )}
</div>
          </div>
        </header>

        <div className="applications-content">
          <section className="applications-heading">
            <div>
              <div className="eyebrow">
                <span className="eyebrow-line" />
                YOUR CAREER JOURNEY
              </div>

              <h1>
                My Applications<span>.</span>
              </h1>

              <p>
                Every opportunity brings you one step closer to your dream
                career. Keep track of your progress here.
              </p>
            </div>

            <NavLink to="/placements" className="explore-jobs-button">
              Explore opportunities
              <ArrowUpRight size={17} />
            </NavLink>
          </section>

          <section className="applications-stats">
            {stats.map((stat) => {
              const Icon = stat.icon;

              return (
                <div className="application-stat-card" key={stat.label}>
                  <div className={`application-stat-icon ${stat.color}`}>
                    <Icon size={20} />
                  </div>
                  <div className="application-stat-value">{stat.value}</div>
                  <div className="application-stat-label">{stat.label}</div>
                  <p>{stat.description}</p>
                </div>
              );
            })}
          </section>

          <section className="application-highlight">
            <div className="highlight-icon">
              <Sparkles size={22} />
            </div>
            <div className="highlight-copy">
              <span>KEEP THE MOMENTUM GOING</span>
              <h3>Your next opportunity is waiting.</h3>
              <p>
                Stay prepared, keep your profile updated, and check your
                application status regularly.
              </p>
            </div>
            <NavLink to="/placements">
              Find opportunities <ArrowUpRight size={16} />
            </NavLink>
          </section>

          <section className="applications-list-section">
            <div className="applications-list-heading">
              <div>
                <span className="section-kicker">CAREER TRACKER</span>
                <h2>Application overview</h2>
                <p>Track all your applications in one place.</p>
              </div>

              <label className="withdrawn-toggle">
                <input
                  type="checkbox"
                  checked={showWithdrawn}
                  onChange={(event) =>
                    setShowWithdrawn(event.target.checked)
                  }
                />
                Show withdrawn
              </label>
            </div>

            <div className="applications-toolbar">
              <div className="application-search">
                <Search size={18} />
                <input
                  type="text"
                  placeholder="Search company, role or location..."
                  value={searchTerm}
                  onChange={(event) => setSearchTerm(event.target.value)}
                />
                {searchTerm && (
                  <button onClick={() => setSearchTerm("")}>
                    <X size={15} />
                  </button>
                )}
              </div>

              <div className="filter-label">
                <Filter size={16} />
                Filter:
              </div>
            </div>

            <div className="application-filter-tabs">
              {statusOptions.map((status) => (
                <button
                  key={status}
                  className={activeFilter === status ? "active" : ""}
                  onClick={() => setActiveFilter(status)}
                >
                  {status}
                </button>
              ))}
            </div>

            <div className="application-cards">
              {visibleApplications.length > 0 ? (
                visibleApplications.map((application) => (
                  <article
                    className="application-card"
                    key={application.id}
                  >
                    <div
                      className="company-logo"
                      style={{ "--company-color": application.logoColor }}
                    >
                      {application.logo}
                    </div>

                    <div className="application-card-main">
                      <div className="application-card-title">
                        <div>
                          <h3>{application.role}</h3>
                          <span className="company-name">
                            {application.company}
                          </span>
                        </div>

                        <span
                          className={`application-status ${getStatusClass(
                            application.status
                          )}`}
                        >
                          <span className="status-dot" />
                          {application.status}
                        </span>
                      </div>

                      <div className="application-meta">
                        <span>
                          <Building2 size={15} />
                          {application.type}
                        </span>
                        <span>
                          <MapPin size={15} />
                          {application.location}
                        </span>
                        <span>
                          <IndianRupee size={15} />
                          {application.package}
                        </span>
                        <span>
                          <Calendar size={15} />
                          Applied {application.appliedOn}
                        </span>
                      </div>

                      {application.interviewDate && (
                        <div className="student-interview-preview">
                          <CalendarDays size={17} />
                          <span>
                            Interview:{" "}
                            {formatDate(application.interviewDate)}
                            {application.interviewTime
                              ? ` Â· ${formatTime(application.interviewTime)}`
                              : ""}
                          </span>
                        </div>
                      )}

                      <div className="application-card-bottom">
                        <div className="application-progress">
                          <div className="progress-track">
                            <span
                              style={{
                                width: `${
                                  application.status === "Rejected" ||
                                  application.status === "Withdrawn"
                                    ? 100
                                    : application.status === "Selected"
                                    ? 100
                                    : application.status === "Shortlisted"
                                    ? 75
                                    : 25
                                }%`,
                              }}
                              className={
                                application.status === "Rejected" ||
                                application.status === "Withdrawn"
                                  ? "progress-ended"
                                  : ""
                              }
                            />
                          </div>
                          <span>
                            {application.status === "Rejected"
                              ? "Process ended"
                              : application.status === "Withdrawn"
                              ? "Withdrawn"
                              : application.status === "Selected"
                              ? "Successfully selected"
                              : application.status === "Shortlisted"
                              ? "Shortlisted"
                              : "Application in progress"}
                          </span>
                        </div>

                        <div className="application-actions">
                          <button
                            className="view-application-button"
                            onClick={() => handleView(application)}
                          >
                            View details
                            <ArrowUpRight size={15} />
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                ))
              ) : (
                <div className="applications-empty">
                  <div>
                    <Search size={25} />
                  </div>
                  <h3>
                    {applications.length === 0
                      ? "No applications yet"
                      : "No applications found"}
                  </h3>
                  <p>
                    {applications.length === 0
                      ? "Your submitted placement applications will appear here. Explore opportunities to get started."
                      : "Try changing your search or selecting a different status."}
                  </p>
                  <button
                    onClick={() => {
                      setSearchTerm("");
                      setActiveFilter("All");
                    }}
                  >
                    Clear filters
                  </button>
                  {applications.length === 0 && (
                    <NavLink to="/placements" className="empty-explore-link">
                      Explore placements <ArrowUpRight size={15} />
                    </NavLink>
                  )}
                </div>
              )}
            </div>
          </section>

          <footer className="applications-footer">
            <span>Â© 2026 CampusConnect. Built for campus life.</span>
            <span>
              Made with <span className="footer-heart">â™¥</span> for students
            </span>
          </footer>
        </div>
      </main>

      {/* Application details modal */}
      {selectedApplication && (
        <div
          className="application-modal-backdrop"
          onClick={() => setSelectedApplication(null)}
        >
          <div
            className="application-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="modal-top">
              <div>
                <span className="section-kicker">APPLICATION DETAILS</span>
                <h2>{selectedApplication.company}</h2>
                <p>{selectedApplication.role}</p>
              </div>
              <button onClick={() => setSelectedApplication(null)}>
                <X size={20} />
              </button>
            </div>

            <div className="modal-status-row">
              <span
                className={`application-status ${getStatusClass(
                  selectedApplication.status
                )}`}
              >
                <span className="status-dot" />
                {selectedApplication.status}
              </span>
              <span className="modal-applied-date">
                Applied {selectedApplication.appliedOn}
              </span>
            </div>

            <div className="modal-information-grid">
              <div>
                <span>LOCATION</span>
                <strong>{selectedApplication.location}</strong>
              </div>
              <div>
                <span>PACKAGE</span>
                <strong>{selectedApplication.package}</strong>
              </div>
              <div>
                <span>APPLICATION TYPE</span>
                <strong>{selectedApplication.type}</strong>
              </div>
              <div>
                <span>APPLICATION ID</span>
                <strong>{selectedApplication.id}</strong>
              </div>
            </div>

            <div className="modal-description">
              <h3>About this role</h3>
              <p>{selectedApplication.description}</p>
            </div>

            {selectedApplication.skills.length > 0 && (
              <div className="modal-skills">
                <h3>Required skills</h3>
                <div>
                  {selectedApplication.skills.map((skill) => (
                    <span key={skill}>{skill}</span>
                  ))}
                </div>
              </div>
            )}

            {/* Interview schedule */}
            <div className="student-interview-section">
              <h3>
                <CalendarDays size={18} />
                Interview schedule
              </h3>

              {selectedApplication.interviewDate ? (
                <>
                  <div className="student-interview-details">
                    <div>
                      <Calendar size={17} />
                      <span>
                        <strong>Date</strong>
                        {formatDate(selectedApplication.interviewDate)}
                      </span>
                    </div>

                    <div>
                      <Clock3 size={17} />
                      <span>
                        <strong>Time</strong>
                        {selectedApplication.interviewTime
                          ? formatTime(selectedApplication.interviewTime)
                          : "Not specified"}
                      </span>
                    </div>

                    <div>
                      <Video size={17} />
                      <span>
                        <strong>Mode</strong>
                        {selectedApplication.interviewMode || "Online"}
                      </span>
                    </div>

                    <div>
                      <FileText size={17} />
                      <span>
                        <strong>Round</strong>
                        {selectedApplication.interviewRound ||
                          "Interview"}
                      </span>
                    </div>
                  </div>

                  {selectedApplication.interviewLocation && (
                    <div className="student-interview-link">
                      {selectedApplication.interviewMode === "Online" ? (
                        <Video size={17} />
                      ) : (
                        <MapPin size={17} />
                      )}
                      <div>
                        <strong>
                          {selectedApplication.interviewMode === "Online"
                            ? "Meeting link"
                            : "Interview venue"}
                        </strong>
                        {/^https?:\/\//i.test(
                          selectedApplication.interviewLocation
                        ) ? (
                          <a
                            href={selectedApplication.interviewLocation}
                            target="_blank"
                            rel="noreferrer"
                          >
                            Join interview <ExternalLink size={14} />
                          </a>
                        ) : (
                          <span>
                            {selectedApplication.interviewLocation}
                          </span>
                        )}
                      </div>
                    </div>
                  )}

                  {selectedApplication.interviewNotes && (
                    <div className="student-interview-notes">
                      <strong>Recruiter instructions</strong>
                      <p>{selectedApplication.interviewNotes}</p>
                    </div>
                  )}
                </>
              ) : (
                <div className="student-no-interview">
                  <Clock3 size={19} />
                  <div>
                    <strong>No interview scheduled yet</strong>
                    <p>
                      Your interview details will appear here once the
                      placement team schedules a round.
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Resume */}
            {selectedRawApplication?.resume?.data && (
              <div className="student-resume-section">
                <h3>
                  <FileText size={18} />
                  Submitted resume
                </h3>

                <div className="student-resume-row">
                  <FileText size={21} />
                  <span>
                    {selectedRawApplication.resume.name || "Resume.pdf"}
                  </span>

                  <a
                    href={selectedRawApplication.resume.data}
                    target="_blank"
                    rel="noreferrer"
                    aria-label="Preview resume"
                    title="Preview resume"
                  >
                    <ExternalLink size={16} />
                  </a>

                  <a
                    href={selectedRawApplication.resume.data}
                    download={
                      selectedRawApplication.resume.name || "resume.pdf"
                    }
                    aria-label="Download resume"
                    title="Download resume"
                  >
                    <Download size={16} />
                  </a>
                </div>
              </div>
            )}

            {/* Application timeline */}
            <div className="modal-timeline">
              <h3>Application timeline</h3>
              <div className="timeline-list">
                {selectedApplication.timeline.map((item, index) => (
                  <div className="timeline-item" key={`${item.title}-${index}`}>
                    <div
                      className={`timeline-marker ${
                        item.done ? "completed" : ""
                      }`}
                    >
                      {item.done ? (
                        <CheckCircle2 size={17} />
                      ) : (
                        <Clock3 size={16} />
                      )}
                    </div>
                    <div className="timeline-item-copy">
                      <strong>{item.title}</strong>
                      <span>{item.date}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="modal-actions">
              {selectedApplication.status !== "Withdrawn" &&
                selectedApplication.status !== "Rejected" &&
                selectedApplication.status !== "Selected" && (
                  <button
                    className="withdraw-button"
                    onClick={() =>
                      handleWithdraw(selectedApplication.id)
                    }
                  >
                    <Trash2 size={16} />
                    Withdraw application
                  </button>
                )}

              <button
                className="modal-done-button"
                onClick={() => setSelectedApplication(null)}
              >
                Close details
              </button>
            </div>
          </div>
        </div>
      )}

      {notice && (
        <div className="application-toast">
          <CheckCircle2 size={18} />
          {notice}
        </div>
      )}
    </div>
  );
}

export default Applications;




