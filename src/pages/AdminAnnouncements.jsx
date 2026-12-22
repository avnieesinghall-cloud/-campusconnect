import { useMemo, useState } from "react";
import {
  Megaphone,
  Send,
  Trash2,
  Users,
  CalendarDays,
  Filter,
  Bell,
  History,
  Sparkles,
} from "lucide-react";
import AdminSidebar from "../components/AdminSidebar";
import { getStudents } from "../components/adminData";
import "./AdminAnnouncements.css";

const ANNOUNCEMENTS_KEY = "ccAdminAnnouncements";
const NOTIFICATIONS_KEY = "ccNotifications";

function readStorage(key) {
  try {
    const value = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

function AdminAnnouncements() {
  const students = getStudents();

  const [announcements, setAnnouncements] = useState(() =>
    readStorage(ANNOUNCEMENTS_KEY)
  );
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [category, setCategory] = useState("General");
  const [audienceType, setAudienceType] = useState("all");
  const [audienceValue, setAudienceValue] = useState("");
  const [filter, setFilter] = useState("All");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const audienceOptions = useMemo(() => {
    if (audienceType === "course") {
      return [...new Set(students.map((student) => student.course).filter(Boolean))];
    }

    if (audienceType === "year") {
      return [...new Set(students.map((student) => student.year).filter(Boolean))];
    }

    return [];
  }, [students, audienceType]);

  const saveAnnouncements = (updated) => {
    setAnnouncements(updated);
    localStorage.setItem(ANNOUNCEMENTS_KEY, JSON.stringify(updated));
  };

  const publishAnnouncement = (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!title.trim() || !message.trim()) {
      setError("Please enter both a title and a message.");
      return;
    }

    if (audienceType !== "all" && !audienceValue) {
      setError("Please select a target audience.");
      return;
    }

    const audience = {
      type: audienceType,
      value: audienceType === "all" ? "All Students" : audienceValue,
    };

    const announcement = {
      id: `announcement-${Date.now()}`,
      title: title.trim(),
      message: message.trim(),
      category,
      audience,
      date: new Date().toISOString(),
      status: "Published",
    };

    const updatedAnnouncements = [announcement, ...announcements];
    saveAnnouncements(updatedAnnouncements);



    setTitle("");
    setMessage("");
    setCategory("General");
    setAudienceType("all");
    setAudienceValue("");
    setSuccess("Announcement published successfully!");
  };

  const deleteAnnouncement = (id) => {
    const updated = announcements.filter((item) => item.id !== id);
    saveAnnouncements(updated);

    const notifications = readStorage(NOTIFICATIONS_KEY).filter(
      (item) => item.id !== id
    );

    localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(notifications));
    window.dispatchEvent(new Event("ccNotificationsUpdated"));
  };

  const filteredAnnouncements =
    filter === "All"
      ? announcements
      : announcements.filter((item) => item.category === filter);

  const audienceLabel = (audience) => {
    if (!audience || audience.type === "all") return "All students";
    return audience.value;
  };

  return (
    <div className="admin-layout">
      <AdminSidebar />

      <main className="admin-main announcements-main">
        <div className="admin-topbar">
          <span className="admin-breadcrumb">Workspace / Announcements</span>
          <div className="admin-top-actions">
            <span className="admin-top-label">Administrator</span>
            <div className="admin-avatar">AD</div>
          </div>
        </div>

        <header className="admin-heading">
          <div className="admin-eyebrow">CAMPUS COMMUNICATION</div>
          <h1>Announcements</h1>
          <p>Share important updates and keep your campus community informed.</p>
        </header>

        <div className="announcement-summary">
          <div className="announcement-summary-icon"><Megaphone size={22} /></div>
          <div>
            <strong>{announcements.length} published announcements</strong>
            <span>Manage campus-wide updates from one place.</span>
          </div>
          <div className="announcement-summary-decoration"><Sparkles size={25} /></div>
        </div>

        <section className="admin-panel announcement-compose">
          <div className="admin-panel-header">
            <div>
              <h2><Send size={17} /> Create announcement</h2>
              <p>Compose a message and choose who should receive it.</p>
            </div>
          </div>

          <form onSubmit={publishAnnouncement} className="admin-form">
            <div className="admin-form-field">
              <label htmlFor="announcement-title">Announcement title</label>
              <input
                id="announcement-title"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="e.g. Semester examination schedule released"
                maxLength={100}
              />
            </div>

            <div className="admin-form-grid">
              <div className="admin-form-field">
                <label htmlFor="announcement-category">Category</label>
                <select
                  id="announcement-category"
                  value={category}
                  onChange={(event) => setCategory(event.target.value)}
                >
                  <option>General</option>
                  <option>Academic</option>
                  <option>Events</option>
                  <option>Placements</option>
                  <option>Important</option>
                </select>
              </div>

              <div className="admin-form-field">
                <label htmlFor="announcement-audience">Send to</label>
                <select
                  id="announcement-audience"
                  value={audienceType}
                  onChange={(event) => {
                    setAudienceType(event.target.value);
                    setAudienceValue("");
                  }}
                >
                  <option value="all">All students</option>
                  <option value="course">Specific course</option>
                  <option value="year">Specific academic year</option>
                </select>
              </div>
            </div>

            {audienceType !== "all" && (
              <div className="admin-form-field">
                <label htmlFor="announcement-target">
                  Select {audienceType === "course" ? "course" : "academic year"}
                </label>
                <select
                  id="announcement-target"
                  value={audienceValue}
                  onChange={(event) => setAudienceValue(event.target.value)}
                >
                  <option value="">Choose an audience</option>
                  {audienceOptions.map((option) => (
                    <option value={option} key={option}>{option}</option>
                  ))}
                </select>
              </div>
            )}

            <div className="admin-form-field">
              <label htmlFor="announcement-message">Message</label>
              <textarea
                id="announcement-message"
                className="announcement-message-input"
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                placeholder="Write the announcement details here..."
                rows={5}
                maxLength={1500}
              />
              <span className="announcement-character-count">
                {message.length}/1500 characters
              </span>
            </div>

            {error && <div className="announcement-feedback error">{error}</div>}
            {success && <div className="announcement-feedback success">{success}</div>}

            <div className="announcement-form-footer">
              <span><Users size={15} /> Audience: {audienceType === "all" ? "All students" : audienceValue || "Not selected"}</span>
              <button type="submit" className="admin-primary-btn">
                <Send size={15} /> Publish announcement
              </button>
            </div>
          </form>
        </section>

        <section className="admin-panel announcement-history">
          <div className="admin-panel-header">
            <div>
              <h2><History size={17} /> Announcement history</h2>
              <p>Review and manage previously published announcements.</p>
            </div>
            <select
              className="announcement-filter"
              value={filter}
              onChange={(event) => setFilter(event.target.value)}
              aria-label="Filter announcements by category"
            >
              <option>All</option>
              <option>General</option>
              <option>Academic</option>
              <option>Events</option>
              <option>Placements</option>
              <option>Important</option>
            </select>
          </div>

          {filteredAnnouncements.length === 0 ? (
            <div className="announcement-empty">
              <div><Bell size={25} /></div>
              <strong>No announcements yet</strong>
              <span>Published announcements will appear here.</span>
            </div>
          ) : (
            <div className="announcement-history-list">
              {filteredAnnouncements.map((item) => (
                <article className="announcement-history-item" key={item.id}>
                  <div className="announcement-history-icon"><Megaphone size={19} /></div>
                  <div className="announcement-history-content">
                    <div className="announcement-history-title">
                      <h3>{item.title}</h3>
                      <span className="announcement-published">Published</span>
                    </div>
                    <p>{item.message}</p>
                    <div className="announcement-history-meta">
                      <span>{item.category}</span>
                      <span><Users size={13} /> {audienceLabel(item.audience)}</span>
                      <span><CalendarDays size={13} /> {new Date(item.date).toLocaleString("en-IN")}</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="admin-icon-btn announcement-delete"
                    onClick={() => deleteAnnouncement(item.id)}
                    title="Delete announcement"
                    aria-label={`Delete ${item.title}`}
                  >
                    <Trash2 size={16} />
                  </button>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default AdminAnnouncements;

