import { useEffect, useMemo, useState } from "react";
import {
  Search,
  FileText,
  Users,
  Clock3,
  CheckCircle2,
  Eye,
  X,
  Building2,
  GraduationCap,
  Mail,
  CalendarDays,
  BriefcaseBusiness,
  Filter,
  Download,
  ExternalLink,
  ShieldCheck,
  AlertCircle,
  Video,
  MapPin,
  Save,
  UserRound,
} from "lucide-react";

import AdminSidebar from "../components/AdminSidebar";
import "./AdminDashboard.css";
import "./AdminApplications.css";

const STORAGE_KEY = "ccPlacementApplications";

const STATUS_OPTIONS = [
  "Pending",
  "Shortlisted",
  "Rejected",
  "Selected",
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
  if (!date) return "—";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "—";

  return parsedDate.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function getStatusClass(status) {
  return String(status || "Pending")
    .toLowerCase()
    .replace(/\s+/g, "-");
}

function getEligibility(application) {
  const eligibility = application.eligibility;

  if (eligibility?.eligible === true) {
    return {
      eligible: true,
      message: "Eligible",
    };
  }

  if (eligibility?.eligible === false) {
    return {
      eligible: false,
      message: "Not eligible",
    };
  }

  const studentCgpa = Number(application.cgpa);
  const requiredCgpa = Number(
    eligibility?.requiredCgpa ?? application.requiredCgpa
  );

  if (
    Number.isFinite(studentCgpa) &&
    Number.isFinite(requiredCgpa) &&
    requiredCgpa > 0
  ) {
    return {
      eligible: studentCgpa >= requiredCgpa,
      message:
        studentCgpa >= requiredCgpa
          ? "Eligible"
          : "Below required CGPA",
    };
  }

  return {
    eligible: null,
    message: "Not verified",
  };
}

function AdminApplications() {
  const [applications, setApplications] = useState(readApplications);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selectedApplication, setSelectedApplication] = useState(null);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");

  const [interviewForm, setInterviewForm] = useState({
    interviewDate: "",
    interviewTime: "",
    interviewMode: "Online",
    interviewRound: "Technical Interview",
    interviewLocation: "",
    interviewNotes: "",
  });

  useEffect(() => {
    const refreshApplications = () => {
      const latest = readApplications();
      setApplications(latest);

      setSelectedApplication((current) => {
        if (!current) return null;
        return (
          latest.find((app) => app.id === current.id) || current
        );
      });
    };

    window.addEventListener("focus", refreshApplications);
    window.addEventListener("storage", refreshApplications);
    window.addEventListener("ccPlacementApplicationsUpdated", refreshApplications);

    return () => {
      window.removeEventListener("focus", refreshApplications);
      window.removeEventListener("storage", refreshApplications);
      window.removeEventListener("ccPlacementApplicationsUpdated", refreshApplications);
    };
  }, []);

  useEffect(() => {
    if (!selectedApplication) return;

    setInterviewForm({
      interviewDate: selectedApplication.interviewDate || "",
      interviewTime: selectedApplication.interviewTime || "",
      interviewMode: selectedApplication.interviewMode || "Online",
      interviewRound:
        selectedApplication.interviewRound || "Technical Interview",
      interviewLocation: selectedApplication.interviewLocation || "",
      interviewNotes: selectedApplication.interviewNotes || "",
    });

    setNotice("");
  }, [selectedApplication?.id]);

  const stats = useMemo(() => {
    return {
      total: applications.length,
      pending: applications.filter(
        (app) => (app.status || "Pending") === "Pending"
      ).length,
      shortlisted: applications.filter(
        (app) => app.status === "Shortlisted"
      ).length,
      selected: applications.filter(
        (app) => app.status === "Selected"
      ).length,
    };
  }, [applications]);

  const filteredApplications = useMemo(() => {
    return applications.filter((app) => {
      const search = searchTerm.toLowerCase();

      const matchesSearch = [
        app.studentName,
        app.studentId,
        app.email,
        app.company,
        app.role,
        app.course,
      ].some((value) =>
        String(value || "").toLowerCase().includes(search)
      );

      const matchesStatus =
        statusFilter === "All" ||
        (app.status || "Pending") === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [applications, searchTerm, statusFilter]);

  const saveApplication = (applicationId, changes) => {
    const currentApplications = readApplications();

    const updatedApplications = currentApplications.map((app) =>
      app.id === applicationId
        ? { ...app, ...changes, updatedAt: new Date().toISOString() }
        : app
    );

    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(updatedApplications)
      );
      window.dispatchEvent(new CustomEvent("ccPlacementApplicationsUpdated"));

      setApplications(updatedApplications);

      const updatedSelected = updatedApplications.find(
        (app) => app.id === applicationId
      );

      if (updatedSelected) {
        setSelectedApplication(updatedSelected);
      }

      return true;
    } catch (error) {
      console.error("Could not save application:", error);
      alert(
        "Unable to save changes. Browser storage may be full. Please try again."
      );
      return false;
    }
  };

  const updateApplicationStatus = (newStatus) => {
    if (!selectedApplication?.id) return;

    const success = saveApplication(selectedApplication.id, {
      status: newStatus,
    });

    if (success) {
      setNotice(`Application status updated to ${newStatus}.`);
    }
  };

  const handleInterviewChange = (event) => {
    const { name, value } = event.target;

    setInterviewForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const saveInterviewDetails = () => {
    if (!selectedApplication?.id) return;

    if (
      interviewForm.interviewDate &&
      !interviewForm.interviewTime
    ) {
      alert("Please enter the interview time.");
      return;
    }

    setSaving(true);

    const success = saveApplication(selectedApplication.id, {
      ...interviewForm,
      interviewScheduled: Boolean(interviewForm.interviewDate),
    });

    if (success) {
      setNotice(
        interviewForm.interviewDate
          ? "Interview details saved successfully."
          : "Interview details cleared successfully."
      );
    }

    setSaving(false);
  };

  const openApplication = (app) => {
    setSelectedApplication(app);
    setNotice("");
  };

  const eligibility = selectedApplication
    ? getEligibility(selectedApplication)
    : null;

  return (
    <div className="admin-layout">
      <AdminSidebar />

      <main className="admin-main">
        <div className="admin-content">
          <div className="admin-page-header">
            <div>
              <p className="admin-eyebrow">
                RECRUITMENT MANAGEMENT
              </p>
              <h1>Applications.</h1>
              <p>
                Review student applications, verify eligibility and
                manage recruitment progress.
              </p>
            </div>

            <div className="admin-header-icon">
              <FileText size={26} />
            </div>
          </div>

          {/* Statistics */}
          <section className="application-stats">
            <div className="application-stat-card">
              <div className="application-stat-icon total">
                <FileText size={21} />
              </div>
              <div>
                <p>Total applications</p>
                <h2>{stats.total}</h2>
              </div>
            </div>

            <div className="application-stat-card">
              <div className="application-stat-icon pending">
                <Clock3 size={21} />
              </div>
              <div>
                <p>Pending review</p>
                <h2>{stats.pending}</h2>
              </div>
            </div>

            <div className="application-stat-card">
              <div className="application-stat-icon shortlisted">
                <Users size={21} />
              </div>
              <div>
                <p>Shortlisted</p>
                <h2>{stats.shortlisted}</h2>
              </div>
            </div>

            <div className="application-stat-card">
              <div className="application-stat-icon selected">
                <CheckCircle2 size={21} />
              </div>
              <div>
                <p>Selected</p>
                <h2>{stats.selected}</h2>
              </div>
            </div>
          </section>

          {/* Applications table */}
          <section className="applications-panel">
            <div className="applications-panel-header">
              <div>
                <h2>Student applications</h2>
                <p>
                  Review applicants, resumes, eligibility and
                  interview details.
                </p>
              </div>

              <span className="application-count">
                {filteredApplications.length} results
              </span>
            </div>

            <div className="applications-toolbar">
              <div className="application-search">
                <Search size={18} />
                <input
                  type="text"
                  placeholder="Search student, company, role..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>

              <div className="application-filter">
                <Filter size={17} />
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <option value="All">All statuses</option>
                  {STATUS_OPTIONS.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="applications-table-wrapper">
              <table className="applications-table">
                <thead>
                  <tr>
                    <th>STUDENT</th>
                    <th>COMPANY / ROLE</th>
                    <th>CGPA</th>
                    <th>APPLIED ON</th>
                    <th>STATUS</th>
                    <th>ACTION</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredApplications.length > 0 ? (
                    filteredApplications.map((app, index) => {
                      const appEligibility = getEligibility(app);

                      return (
                        <tr key={app.id || index}>
                          <td>
                            <div className="applicant-cell">
                              <div className="applicant-avatar">
                                {(app.studentName || "S")
                                  .charAt(0)
                                  .toUpperCase()}
                              </div>

                              <div>
                                <strong>
                                  {app.studentName || "Unknown Student"}
                                </strong>
                                <span>
                                  {app.studentId || "No student ID"}
                                </span>
                              </div>
                            </div>
                          </td>

                          <td>
                            <div className="company-cell">
                              <strong>
                                {app.company || "Unknown Company"}
                              </strong>
                              <span>
                                {app.role || "Position not specified"}
                              </span>
                            </div>
                          </td>

                          <td>
                            <strong>{app.cgpa ?? "—"}</strong>
                          </td>

                          <td>{formatDate(app.appliedAt)}</td>

                          <td>
                            <span
                              className={`application-status ${getStatusClass(
                                app.status
                              )}`}
                            >
                              {app.status || "Pending"}
                            </span>
                          </td>

                          <td>
                            <button
                              type="button"
                              className="application-view-btn"
                              onClick={() => openApplication(app)}
                            >
                              <Eye size={16} />
                              View
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan="6">
                        <div className="applications-empty">
                          <FileText size={38} />
                          <h3>No applications found</h3>
                          <p>
                            {applications.length === 0
                              ? "Student applications will appear here once students apply for placements."
                              : "Try changing your search or status filter."}
                          </p>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>

          <div className="applications-note">
            <FileText size={17} />
            <p>
              Application records are currently stored in this
              browser's local storage. They are not yet shared across
              different users or devices.
            </p>
          </div>
        </div>
      </main>

      {/* Applicant details modal */}
      {selectedApplication && (
        <div
          className="application-modal-overlay"
          onClick={() => setSelectedApplication(null)}
        >
          <div
            className="application-modal application-modal-enhanced"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="application-modal-header">
              <div>
                <p>APPLICATION DETAILS</p>
                <h2>Applicant profile</h2>
              </div>

              <button
                type="button"
                className="application-modal-close"
                onClick={() => setSelectedApplication(null)}
                aria-label="Close"
              >
                <X size={21} />
              </button>
            </div>

            {/* Student profile */}
            <div className="application-profile">
              <div className="application-profile-avatar">
                {(selectedApplication.studentName || "S")
                  .charAt(0)
                  .toUpperCase()}
              </div>

              <div>
                <h3>
                  {selectedApplication.studentName || "Unknown Student"}
                </h3>
                <p>
                  {selectedApplication.studentId || "No student ID"}
                </p>
              </div>
            </div>

            <div className="admin-application-section">
              <h3>
                <UserRound size={18} />
                Student information
              </h3>

              <div className="application-detail-grid">
                <div className="application-detail-item">
                  <Mail size={18} />
                  <div>
                    <span>Email address</span>
                    <strong>
                      {selectedApplication.email || "Not provided"}
                    </strong>
                  </div>
                </div>

                <div className="application-detail-item">
                  <GraduationCap size={18} />
                  <div>
                    <span>Course</span>
                    <strong>
                      {selectedApplication.course || "Not provided"}
                    </strong>
                  </div>
                </div>

                <div className="application-detail-item">
                  <GraduationCap size={18} />
                  <div>
                    <span>CGPA</span>
                    <strong>
                      {selectedApplication.cgpa ?? "Not provided"}
                    </strong>
                  </div>
                </div>

                <div className="application-detail-item">
                  <CalendarDays size={18} />
                  <div>
                    <span>Applied on</span>
                    <strong>
                      {formatDate(selectedApplication.appliedAt)}
                    </strong>
                  </div>
                </div>
              </div>
            </div>

            {/* Placement information */}
            <div className="admin-application-section">
              <h3>
                <BriefcaseBusiness size={18} />
                Placement information
              </h3>

              <div className="application-detail-grid">
                <div className="application-detail-item">
                  <Building2 size={18} />
                  <div>
                    <span>Company</span>
                    <strong>
                      {selectedApplication.company || "Not provided"}
                    </strong>
                  </div>
                </div>

                <div className="application-detail-item">
                  <BriefcaseBusiness size={18} />
                  <div>
                    <span>Position</span>
                    <strong>
                      {selectedApplication.role || "Not provided"}
                    </strong>
                  </div>
                </div>

                <div className="application-detail-item">
                  <FileText size={18} />
                  <div>
                    <span>Package</span>
                    <strong>
                      {selectedApplication.package || "Not specified"}
                    </strong>
                  </div>
                </div>

                <div className="application-detail-item">
                  <CalendarDays size={18} />
                  <div>
                    <span>Application ID</span>
                    <strong>
                      {selectedApplication.id || "Not available"}
                    </strong>
                  </div>
                </div>
              </div>
            </div>

            {/* Eligibility */}
            <div className="admin-application-section">
              <h3>
                <ShieldCheck size={18} />
                Eligibility verification
              </h3>

              <div
                className={`admin-eligibility-card ${
                  eligibility.eligible === true
                    ? "is-eligible"
                    : eligibility.eligible === false
                    ? "not-eligible"
                    : "eligibility-unknown"
                }`}
              >
                {eligibility.eligible === true ? (
                  <CheckCircle2 size={21} />
                ) : (
                  <AlertCircle size={21} />
                )}

                <div>
                  <strong>{eligibility.message}</strong>
                  <p>
                    Student CGPA: {selectedApplication.cgpa ?? "—"}
                    {" · "}
                    Required CGPA:{" "}
                    {selectedApplication.eligibility?.requiredCgpa ??
                      selectedApplication.requiredCgpa ??
                      "Not available"}
                  </p>
                </div>
              </div>

              <p className="admin-verification-caption">
                This is a preliminary check using the eligibility
                information saved with the application. Verify official
                academic records before making a final recruitment decision.
              </p>
            </div>

            {/* Resume */}
            <div className="admin-application-section">
              <h3>
                <FileText size={18} />
                Student resume
              </h3>

              {selectedApplication.resume?.data ? (
                <div className="admin-resume-card">
                  <div className="admin-resume-icon">
                    <FileText size={23} />
                  </div>

                  <div className="admin-resume-info">
                    <strong>
                      {selectedApplication.resume.name || "Student resume"}
                    </strong>
                    <span>
                      {selectedApplication.resume.size
                        ? `${(
                            selectedApplication.resume.size / 1024
                          ).toFixed(0)} KB`
                        : "Uploaded document"}
                    </span>
                  </div>

                  <div className="admin-resume-actions">
                    <a
                      href={selectedApplication.resume.data}
                      target="_blank"
                      rel="noreferrer"
                      className="admin-resume-action"
                    >
                      <ExternalLink size={16} />
                      Preview
                    </a>

                    <a
                      href={selectedApplication.resume.data}
                      download={
                        selectedApplication.resume.name || "resume.pdf"
                      }
                      className="admin-resume-action"
                    >
                      <Download size={16} />
                      Download
                    </a>
                  </div>
                </div>
              ) : (
                <div className="admin-resume-missing">
                  <AlertCircle size={19} />
                  <span>No resume was attached to this application.</span>
                </div>
              )}
            </div>

            {/* Status */}
            <div className="admin-application-section">
              <h3>
                <CheckCircle2 size={18} />
                Recruitment decision
              </h3>

              <div className="application-status-control">
                <label htmlFor="application-status">
                  Update application status
                </label>

                <select
                  id="application-status"
                  value={selectedApplication.status || "Pending"}
                  onChange={(e) =>
                    updateApplicationStatus(e.target.value)
                  }
                >
                  {STATUS_OPTIONS.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Interview scheduling */}
            <div className="admin-application-section">
              <h3>
                <CalendarDays size={18} />
                Interview scheduling
              </h3>

              <div className="admin-interview-grid">
                <div className="admin-interview-field">
                  <label htmlFor="interviewDate">
                    Interview date
                  </label>
                  <input
                    id="interviewDate"
                    name="interviewDate"
                    type="date"
                    value={interviewForm.interviewDate}
                    onChange={handleInterviewChange}
                  />
                </div>

                <div className="admin-interview-field">
                  <label htmlFor="interviewTime">
                    Interview time
                  </label>
                  <input
                    id="interviewTime"
                    name="interviewTime"
                    type="time"
                    value={interviewForm.interviewTime}
                    onChange={handleInterviewChange}
                  />
                </div>

                <div className="admin-interview-field">
                  <label htmlFor="interviewRound">
                    Interview round
                  </label>
                  <select
                    id="interviewRound"
                    name="interviewRound"
                    value={interviewForm.interviewRound}
                    onChange={handleInterviewChange}
                  >
                    <option>Technical Interview</option>
                    <option>HR Interview</option>
                    <option>Aptitude Test</option>
                    <option>Group Discussion</option>
                    <option>Assessment Test</option>
                    <option>Final Interview</option>
                  </select>
                </div>

                <div className="admin-interview-field">
                  <label htmlFor="interviewMode">
                    Interview mode
                  </label>
                  <select
                    id="interviewMode"
                    name="interviewMode"
                    value={interviewForm.interviewMode}
                    onChange={handleInterviewChange}
                  >
                    <option>Online</option>
                    <option>Offline</option>
                  </select>
                </div>

                <div className="admin-interview-field admin-interview-full">
                  <label htmlFor="interviewLocation">
                    Meeting link / venue
                  </label>
                  <input
                    id="interviewLocation"
                    name="interviewLocation"
                    type="text"
                    placeholder="Enter meeting link or venue"
                    value={interviewForm.interviewLocation}
                    onChange={handleInterviewChange}
                  />
                </div>

                <div className="admin-interview-field admin-interview-full">
                  <label htmlFor="interviewNotes">
                    Interview instructions / notes
                  </label>
                  <textarea
                    id="interviewNotes"
                    name="interviewNotes"
                    rows="3"
                    placeholder="Add instructions, preparation details or internal notes..."
                    value={interviewForm.interviewNotes}
                    onChange={handleInterviewChange}
                  />
                </div>
              </div>

              <button
                type="button"
                className="admin-save-interview"
                onClick={saveInterviewDetails}
                disabled={saving}
              >
                <Save size={17} />
                {saving ? "Saving..." : "Save interview details"}
              </button>

              {selectedApplication.interviewDate && (
                <div className="admin-scheduled-interview">
                  <CalendarDays size={18} />
                  <div>
                    <strong>Interview scheduled</strong>
                    <span>
                      {formatDate(selectedApplication.interviewDate)}
                      {selectedApplication.interviewTime
                        ? ` at ${selectedApplication.interviewTime}`
                        : ""}
                      {" · "}
                      {selectedApplication.interviewMode || "Online"}
                    </span>
                  </div>
                </div>
              )}
            </div>

            {notice && (
              <div className="admin-application-notice">
                <CheckCircle2 size={17} />
                {notice}
              </div>
            )}

            <div className="application-modal-footer">
              <span
                className={`application-status ${getStatusClass(
                  selectedApplication.status
                )}`}
              >
                {selectedApplication.status || "Pending"}
              </span>

              <button
                type="button"
                onClick={() => setSelectedApplication(null)}
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminApplications;