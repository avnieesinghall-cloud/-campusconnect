import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Bell,
  CalendarDays,
  BriefcaseBusiness,
  CheckCircle2,
  CheckCheck,
  Trash2,
  ArrowUpRight,
  Clock3,
  FileText,
  Inbox,
  Sparkles,
  Megaphone,
  X,
} from "lucide-react";
import { getStudents } from "../components/adminData";
import "./Notifications.css";

const NOTIFICATIONS_KEY = "ccNotifications";
const APPLICATIONS_KEY = "ccPlacementApplications";

const initialNotifications = [
  {
    id: "welcome-campusconnect",
    type: "general",
    title: "Welcome to your notification center!",
    message: "Stay updated with campus announcements, placement activities and important reminders.",
    date: new Date().toISOString(),
    read: false,
  },
  {
    id: "event-hackthefuture",
    type: "event",
    title: "HackTheFuture 2026",
    message: "Get ready for the upcoming campus hackathon. Check your event registrations for details.",
    date: new Date().toISOString(),
    read: false,
  },
  {
    id: "event-techverse",
    type: "event",
    title: "TechVerse 3.0 announcement",
    message: "A new campus tech fest is coming soon. Explore the Events section for updates.",
    date: new Date(Date.now() - 86400000).toISOString(),
    read: true,
  },
];

function readNotifications() {
  try {
    const saved = JSON.parse(localStorage.getItem(NOTIFICATIONS_KEY) || "null");
    const regularNotifications = Array.isArray(saved)
      ? saved.filter((item) => item.type !== "announcement")
      : initialNotifications;

    return [...getAnnouncementNotifications(), ...regularNotifications];
  } catch {
    return [...getAnnouncementNotifications(), ...initialNotifications];
  }
}

function readApplications() {
  try {
    const saved = JSON.parse(localStorage.getItem(APPLICATIONS_KEY) || "[]");
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

function getAnnouncementNotifications() {
  let session = null;
  let announcements = [];
  let savedNotifications = [];
  let dismissedAnnouncements = [];

  try {
    session = JSON.parse(localStorage.getItem("campusconnectSession") || "null");
    announcements = JSON.parse(localStorage.getItem("ccAdminAnnouncements") || "[]");
    savedNotifications = JSON.parse(localStorage.getItem(NOTIFICATIONS_KEY) || "[]");
    dismissedAnnouncements = JSON.parse(localStorage.getItem("ccDismissedAnnouncements") || "[]");
  } catch {
    return [];
  }

  if (!session || !Array.isArray(announcements)) return [];

  const savedReadStates = new Map(
    (Array.isArray(savedNotifications) ? savedNotifications : [])
      .filter((item) => item.type === "announcement")
      .map((item) => [item.id, item.read])
  );

  const dismissedIds = Array.isArray(dismissedAnnouncements)
    ? dismissedAnnouncements
    : [];

  const students = getStudents();
  const student = students.find((item) =>
    (session.email && item.email &&
      item.email.toLowerCase() === session.email.toLowerCase()) ||
    (session.studentId &&
      (item.id === session.studentId || item.studentId === session.studentId))
  );

  return announcements
    .filter((announcement) => {
      if (dismissedIds.includes(announcement.id)) return false;

      const audience = announcement.audience;

      if (!audience || audience.type === "all") return true;
      if (!student) return false;

      if (audience.type === "course") {
        return student.course === audience.value;
      }

      if (audience.type === "year") {
        return student.year === audience.value;
      }

      return false;
    })
    .map((announcement) => ({
      id: announcement.id,
      type: "announcement",
      title: announcement.title,
      message: announcement.message,
      date: announcement.date,
      read: savedReadStates.get(announcement.id) ?? false,
      category: announcement.category,
    }));
}
function formatDate(date) {
  if (!date) return "Recently";

  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return "Recently";

  return parsed.toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function getApplicationNotifications() {
  const applications = readApplications();
  const generated = [];

  applications.forEach((application) => {
    const id = application.id || `${application.company}-${application.role}`;
    const company = application.company || "A company";
    const role = application.role || "your application";
    const status = application.status || "Pending";

    generated.push({
      id: `application-${id}-${status}`,
      type: "placement",
      title: `Application update: ${company}`,
      message: `Your application for ${role} is currently marked as ${status}. Visit My Applications to see the latest details.`,
      date: application.updatedAt || application.createdAt || new Date().toISOString(),
      read: false,
      link: "/applications",
    });

    const scheduledDate = application.interviewDate || application.scheduledDate;

    if (scheduledDate) {
      const interviewDate = new Date(scheduledDate);

      if (!Number.isNaN(interviewDate.getTime()) && interviewDate >= new Date()) {
        generated.push({
          id: `interview-${id}-${scheduledDate}`,
          type: "placement",
          title: `Interview scheduled: ${company}`,
          message: `Your ${application.interviewRound || "interview"} for ${role} is scheduled for ${formatDate(scheduledDate)}${application.interviewTime ? ` at ${application.interviewTime}` : ""}${application.interviewMode ? ` (${application.interviewMode})` : ""}${application.interviewLocation ? `. Venue / link: ${application.interviewLocation}` : ""}.`,
          date: scheduledDate,
          read: false,
          link: "/placement-prep",
        });
      }
    }
  });

  return generated;
}

function Notifications() {
  const [notifications, setNotifications] = useState(readNotifications);
  const [activeFilter, setActiveFilter] = useState("All");
  const [showConfirm, setShowConfirm] = useState(false);

  useEffect(() => {
    const refreshPlacementNotifications = () => {
      const generatedNotifications = [
        ...getApplicationNotifications(),
        ...getAnnouncementNotifications(),
      ];

      setNotifications((previous) => {
        const existingIds = new Set(previous.map((item) => item.id));
        const newItems = generatedNotifications.filter(
          (item) => !existingIds.has(item.id)
        );

        return [...newItems, ...previous];
      });
    };

    refreshPlacementNotifications();

    window.addEventListener("ccPlacementApplicationsUpdated", refreshPlacementNotifications);
    window.addEventListener("storage", refreshPlacementNotifications);

    return () => {
      window.removeEventListener("ccPlacementApplicationsUpdated", refreshPlacementNotifications);
      window.removeEventListener("storage", refreshPlacementNotifications);
    };
  }, []);

  useEffect(() => {
    localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(notifications));
  }, [notifications]);

  const unreadCount = notifications.filter((item) => !item.read).length;

  const filteredNotifications = useMemo(() => {
    if (activeFilter === "Unread") {
      return notifications.filter((item) => !item.read);
    }

    if (activeFilter === "Events") {
      return notifications.filter((item) => item.type === "event");
    }

    if (activeFilter === "Placements") {
      return notifications.filter((item) => item.type === "placement");
    }

    if (activeFilter === "Announcements") {
      return notifications.filter((item) => item.type === "announcement");
    }

    return notifications;
  }, [notifications, activeFilter]);

  const markAsRead = (id) => {
    setNotifications((previous) =>
      previous.map((item) =>
        item.id === id ? { ...item, read: true } : item
      )
    );
  };

  const markAllAsRead = () => {
    setNotifications((previous) =>
      previous.map((item) => ({ ...item, read: true }))
    );
  };

  const deleteNotification = (id) => {
    const item = notifications.find((notification) => notification.id === id);

    if (item?.type === "announcement") {
      const dismissed = JSON.parse(
        localStorage.getItem("ccDismissedAnnouncements") || "[]"
      );

      if (!dismissed.includes(id)) {
        localStorage.setItem(
          "ccDismissedAnnouncements",
          JSON.stringify([...dismissed, id])
        );
      }
    }

    setNotifications((previous) =>
      previous.filter((item) => item.id !== id)
    );
  };

  const clearAll = () => {
    const announcementIds = notifications
      .filter((item) => item.type === "announcement")
      .map((item) => item.id);

    const dismissed = JSON.parse(
      localStorage.getItem("ccDismissedAnnouncements") || "[]"
    );

    localStorage.setItem(
      "ccDismissedAnnouncements",
      JSON.stringify([...new Set([...dismissed, ...announcementIds])])
    );

    setNotifications([]);
    setShowConfirm(false);
  };

  const getIcon = (type) => {
    if (type === "event") return CalendarDays;
    if (type === "placement") return BriefcaseBusiness;
    if (type === "announcement") return Megaphone;
    return Sparkles;
  };

  return (
    <div className="notifications-page">
      <div className="notifications-topbar">
        <div>
          <span className="notifications-breadcrumb">Workspace / Notifications</span>
          <p>YOUR CAMPUSCONNECT INBOX</p>
        </div>

        <Link to="/" className="notifications-home-link">
          Back to overview <ArrowUpRight size={16} />
        </Link>
      </div>

      <header className="notifications-header">
        <div>
          <span className="notifications-eyebrow">
            <Bell size={14} /> NOTIFICATION CENTER
          </span>
          <h1>Your updates, <span>all in one place.</span></h1>
          <p>Important announcements and updates about your campus journey.</p>
        </div>

        <div className="notifications-header-icon">
          <Bell size={28} />
          {unreadCount > 0 && <span>{unreadCount > 99 ? "99+" : unreadCount}</span>}
        </div>
      </header>

      <section className="notifications-overview">
        <div className="notifications-overview-card">
          <div className="notifications-stat-icon purple">
            <Inbox size={21} />
          </div>
          <div>
            <strong>{notifications.length}</strong>
            <span>Total notifications</span>
          </div>
        </div>

        <div className="notifications-overview-card">
          <div className="notifications-stat-icon blue">
            <Bell size={21} />
          </div>
          <div>
            <strong>{unreadCount}</strong>
            <span>Unread updates</span>
          </div>
        </div>

        <div className="notifications-overview-card">
          <div className="notifications-stat-icon green">
            <CheckCircle2 size={21} />
          </div>
          <div>
            <strong>{notifications.length - unreadCount}</strong>
            <span>Already read</span>
          </div>
        </div>
      </section>

      <section className="notifications-content">
        <div className="notifications-section-heading">
          <div>
            <span className="notifications-section-kicker">YOUR ACTIVITY</span>
            <h2>Recent notifications</h2>
            <p>Keep track of everything happening around you.</p>
          </div>

          <div className="notifications-heading-actions">
            <button
              className="notifications-mark-all"
              onClick={markAllAsRead}
              disabled={unreadCount === 0}
            >
              <CheckCheck size={16} /> Mark all as read
            </button>

            <button
              className="notifications-clear"
              onClick={() => setShowConfirm(true)}
              disabled={notifications.length === 0}
              title="Clear all notifications"
            >
              <Trash2 size={16} />
            </button>
          </div>
        </div>

        <div className="notifications-filters">
          {["All", "Unread", "Events", "Placements", "Announcements"].map((filter) => (
            <button
              key={filter}
              className={activeFilter === filter ? "active" : ""}
              onClick={() => setActiveFilter(filter)}
            >
              {filter}
              {filter === "Unread" && unreadCount > 0 && (
                <span className="notifications-filter-count">{unreadCount}</span>
              )}
            </button>
          ))}
        </div>

        <div className="notifications-list">
          {filteredNotifications.length === 0 ? (
            <div className="notifications-empty">
              <div className="notifications-empty-icon">
                <Inbox size={30} />
              </div>
              <h3>You're all caught up!</h3>
              <p>
                {activeFilter === "Unread"
                  ? "You have no unread notifications right now."
                  : "There are no notifications in this category yet."}
              </p>
              {activeFilter !== "All" && (
                <button onClick={() => setActiveFilter("All")}>
                  View all notifications
                </button>
              )}
            </div>
          ) : (
            filteredNotifications.map((item) => {
              const Icon = getIcon(item.type);

              return (
                <article
                  className={`notification-card ${!item.read ? "unread" : ""}`}
                  key={item.id}
                >
                  <div className={`notification-card-icon ${item.type}`}>
                    <Icon size={21} />
                  </div>

                  <div className="notification-card-content">
                    <div className="notification-card-title-row">
                      <h3>{item.title}</h3>
                      {!item.read && <span className="notification-unread-dot" />}
                    </div>

                    <p>{item.message}</p>

                    <div className="notification-card-meta">
                      <span><Clock3 size={13} /> {formatDate(item.date)}</span>
                      <span className="notification-category">
                        {item.type === "placement"
                          ? "PLACEMENTS"
                          : item.type === "event"
                          ? "EVENTS"
                          : item.type === "announcement"
                          ? "ANNOUNCEMENTS"
                          : "GENERAL"}
                      </span>
                    </div>

                    {item.link && (
                      <Link
                        to={item.link}
                        className="notification-view-link"
                        onClick={() => markAsRead(item.id)}
                      >
                        View details <ArrowUpRight size={14} />
                      </Link>
                    )}
                  </div>

                  <div className="notification-card-actions">
                    {!item.read && (
                      <button
                        onClick={() => markAsRead(item.id)}
                        title="Mark as read"
                        aria-label="Mark notification as read"
                      >
                        <CheckCheck size={17} />
                      </button>
                    )}
                    <button
                      onClick={() => deleteNotification(item.id)}
                      title="Delete notification"
                      aria-label="Delete notification"
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
                </article>
              );
            })
          )}
        </div>
      </section>

      <div className="notifications-footer">
        <FileText size={15} />
        Notifications are saved in this browser on this device.
      </div>

      {showConfirm && (
        <div className="notifications-modal-backdrop">
          <div className="notifications-confirm-modal">
            <button
              className="notifications-modal-close"
              onClick={() => setShowConfirm(false)}
              aria-label="Close confirmation"
            >
              <X size={19} />
            </button>
            <div className="notifications-modal-icon">
              <Trash2 size={23} />
            </div>
            <h3>Clear all notifications?</h3>
            <p>This will permanently remove all notifications saved in this browser.</p>
            <div className="notifications-modal-actions">
              <button onClick={() => setShowConfirm(false)}>Cancel</button>
              <button onClick={clearAll}>Clear all</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Notifications;





