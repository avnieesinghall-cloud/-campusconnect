import { useEffect, useState } from "react";
import { Search, UserRound, ShieldCheck, ShieldOff, Eye, X, Pencil, Save, History } from "lucide-react";
import AdminSidebar from "../components/AdminSidebar";
import { getStudents, saveStudents, getStudentActivity, addStudentActivity } from "../components/adminData";
import "./AdminDashboard.css";

export default function AdminStudents() {
  const [students,setStudents] = useState(getStudents);
  const [search,setSearch] = useState("");
  const [activity, setActivity] = useState(getStudentActivity);
  const [historyStudent, setHistoryStudent] = useState(null);
  const [statusFilter,setStatusFilter] = useState("All");
  const [courseFilter,setCourseFilter] = useState("All");
  const [yearFilter,setYearFilter] = useState("All");
  const [sortBy,setSortBy] = useState("name");
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({});

  useEffect(() => {
    const refreshStudents = () => setStudents(getStudents());
    const refreshActivity = () => setActivity(getStudentActivity());
    window.addEventListener("ccStudentActivityUpdated", refreshActivity);

    window.addEventListener("ccStudentRegistered", refreshStudents);
    window.addEventListener("ccAdminStudentsUpdated", refreshStudents);
    window.addEventListener("storage", refreshStudents);

    return () => {
      window.removeEventListener("ccStudentRegistered", refreshStudents);
      window.removeEventListener("ccAdminStudentsUpdated", refreshStudents);
      window.removeEventListener("storage", refreshStudents);
      window.removeEventListener("ccStudentActivityUpdated", refreshActivity);
    };
  }, []);
  const persist = data => { setStudents(data);saveStudents(data); };
  const toggleStatus = id => {
    const target = students.find(student => student.id === id);
    if (!target) return;

    const nextStatus = target.status === "Active" ? "Inactive" : "Active";
    persist(students.map(student =>
      student.id === id ? { ...student, status: nextStatus } : student
    ));

    addStudentActivity(
      target,
      nextStatus === "Active" ? "Account activated" : "Account deactivated",
      `Account access changed to ${nextStatus}.`
    );
  };
  const startEditing = () => {
    setEditForm({
      name: selectedStudent.name || "",
      phone: selectedStudent.phone || "",
      location: selectedStudent.location || "",
      course: selectedStudent.course || "",
      department: selectedStudent.department || "",
      year: selectedStudent.year || "",
      semester: selectedStudent.semester || "",
      cgpa: selectedStudent.cgpa || "",
      graduation: selectedStudent.graduation || ""
    });
    setIsEditing(true);
  };

  const saveStudentEdits = () => {
    if (!editForm.name.trim()) {
      window.alert("Student name is required.");
      return;
    }

    if (editForm.cgpa.trim() !== "" &&
        (!Number.isFinite(Number(editForm.cgpa)) ||
         Number(editForm.cgpa) < 0 ||
         Number(editForm.cgpa) > 10)) {
      window.alert("Please enter a valid CGPA between 0 and 10.");
      return;
    }

    const completionFields = [
      editForm.name, selectedStudent.email, editForm.phone,
      editForm.location, selectedStudent.bio, selectedStudent.github,
      selectedStudent.linkedin, editForm.course, editForm.department,
      editForm.semester, editForm.cgpa, editForm.graduation
    ];

    const profileCompletion = Math.round(
      completionFields.filter(value => String(value || "").trim()).length /
      completionFields.length * 100
    );

    const updatedStudent = {
      ...selectedStudent,
      ...editForm,
      name: editForm.name.trim(),
      profileCompletion
    };

    const updatedStudents = students.map(student =>
      student.id === selectedStudent.id ? updatedStudent : student
    );

    persist(updatedStudents);
    addStudentActivity(updatedStudent, "Profile updated", "Administrator saved student profile changes.");

    try {
      const registeredUsers = JSON.parse(
        localStorage.getItem("campusconnectUsers") || "[]"
      );

      const updatedUsers = registeredUsers.map(user =>
        user.email?.trim().toLowerCase() === selectedStudent.email?.trim().toLowerCase()
          ? { ...user, name: updatedStudent.name }
          : user
      );

      localStorage.setItem("campusconnectUsers", JSON.stringify(updatedUsers));
    } catch (error) {
      console.error("Could not sync registered student name:", error);
    }

    setSelectedStudent(updatedStudent);
    setIsEditing(false);
  };
  const courses = [...new Set(students.map(student => student.course).filter(Boolean))].sort();
  const years = [...new Set(students.map(student => student.year).filter(Boolean))].sort();

  const filtered = students
    .filter(student => `${student.id} ${student.name} ${student.email} ${student.course}`.toLowerCase().includes(search.toLowerCase()))
    .filter(student => statusFilter === "All" || student.status === statusFilter)
    .filter(student => courseFilter === "All" || student.course === courseFilter)
    .filter(student => yearFilter === "All" || student.year === yearFilter)
    .sort((a, b) => {
      if (sortBy === "cgpa") return (Number(b.cgpa) || 0) - (Number(a.cgpa) || 0);
      if (sortBy === "completion") return (Number(b.profileCompletion) || 0) - (Number(a.profileCompletion) || 0);
      return (a.name || "").localeCompare(b.name || "");
    });

  const resetFilters = () => {
    setSearch("");
    setStatusFilter("All");
    setCourseFilter("All");
    setYearFilter("All");
    setSortBy("name");
  };
  const active = students.filter(student=>student.status==="Active").length;

  return <div className="admin-layout"><AdminSidebar/><main className="admin-main admin-students-page">
    <div className="admin-topbar"><span className="admin-breadcrumb">Workspace / Students</span><div className="admin-top-actions"><span className="admin-top-label">Administrator</span><div className="admin-avatar">AD</div></div></div>
    <header className="admin-heading"><div className="admin-eyebrow">STUDENT DIRECTORY</div><h1>Student management.</h1><p>Review student records and manage account access.</p></header>
    <section className="admin-stats">
      <article className="admin-stat-card"><div className="admin-stat-top">Total students <div className="admin-stat-icon"><UserRound size={19}/></div></div><div className="admin-stat-value">{students.length}</div><div className="admin-stat-foot">Records in this demo directory</div></article>
      <article className="admin-stat-card"><div className="admin-stat-top">Active accounts <div className="admin-stat-icon"><ShieldCheck size={19}/></div></div><div className="admin-stat-value">{active}</div><div className="admin-stat-foot">Currently marked active</div></article>
      <article className="admin-stat-card"><div className="admin-stat-top">Inactive accounts <div className="admin-stat-icon"><ShieldOff size={19}/></div></div><div className="admin-stat-value">{students.length-active}</div><div className="admin-stat-foot">Currently marked inactive</div></article>
    </section>
    <section className="admin-panel">
      <div className="admin-panel-header"><div><h2>Students ({filtered.length} shown)</h2><p>Manage student account status</p></div><span className="admin-status upcoming">Registration sync</span></div>
      <div className="admin-student-filter-toolbar">
        <div className="admin-student-search">
          <Search size={16} />
          <input
            placeholder="Search name, email or student ID..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>

        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
          <option value="All">All statuses</option>
          <option value="Active">Active</option>
          <option value="Inactive">Inactive</option>
        </select>

        <select value={courseFilter} onChange={e => setCourseFilter(e.target.value)}>
          <option value="All">All courses</option>
          {courses.map(course => <option key={course} value={course}>{course}</option>)}
        </select>

        <select value={yearFilter} onChange={e => setYearFilter(e.target.value)}>
          <option value="All">All years</option>
          {years.map(year => <option key={year} value={year}>{year}</option>)}
        </select>

        <select value={sortBy} onChange={e => setSortBy(e.target.value)}>
          <option value="name">Sort: Name</option>
          <option value="cgpa">Sort: Highest CGPA</option>
          <option value="completion">Sort: Profile completion</option>
        </select>

        <button className="admin-student-reset-btn" onClick={resetFilters}>
          Reset filters
        </button>
      </div>
      <div className="admin-student-results-count">
        Showing <strong>{filtered.length}</strong> of <strong>{students.length}</strong> students
      </div>
      <div className="admin-table-wrap" style={{marginTop:18}}><table className="admin-table">
        <thead><tr><th>Student</th><th>Student ID</th><th>Course</th><th>Year</th><th>CGPA</th><th>Profile completion</th><th>Status</th><th>Access</th></tr></thead>
        <tbody>{filtered.map(student=><tr key={student.id}>
          <td><strong>{student.name}</strong><br/><small>{student.email}</small></td><td>{student.id}</td><td>{student.course}</td><td>{student.year}</td><td>{student.cgpa}</td>
          <td>
            {Number.isFinite(Number(student.profileCompletion)) ? (
              <div className="admin-student-completion">
                <div className="admin-student-completion-track">
                  <span style={{ width: `${Math.max(0, Math.min(100, Number(student.profileCompletion)))}%` }} />
                </div>
                <strong>{Math.max(0, Math.min(100, Number(student.profileCompletion)))}%</strong>
              </div>
            ) : (
              <span className="admin-student-incomplete">Not updated</span>
            )}
          </td>
          <td><span className={student.status==="Active"?"admin-status":"admin-status inactive"}>{student.status}</span></td>
          <td>
            <div className="admin-student-actions">
              <button className="admin-student-view-btn" onClick={() => setSelectedStudent(student)}>
                <Eye size={15} /> View
              </button>              <button
                className="admin-student-history-btn"
                onClick={() => setHistoryStudent(student)}
                title={`View activity history for ${student.name}`}
              >
                <History size={15} /> History
              </button>
              <button
                className={student.status==="Active"?"admin-secondary-btn":"admin-primary-btn"}
                style={{padding:"8px 10px"}}
                onClick={()=>toggleStatus(student.id)}
              >
                {student.status==="Active"?"Deactivate":"Activate"}
              </button>
            </div>
          </td>
        </tr>)}</tbody>
      </table>{filtered.length===0&&<div className="admin-empty">No students match your search.</div>}</div>
      <div className="admin-alert">Registered student accounts and saved profile details sync here in this browser. Students can complete their academic and personal information from My Profile. Account access is controlled by the administrator.</div>
    </section>
    <section className="admin-panel admin-student-activity-panel">
      <div className="admin-panel-header">
        <div>
          <h2>Student Activity History</h2>
          <p>Recent registrations, profile updates and account access changes.</p>
        </div>
        <span className="admin-status upcoming">{activity.length} records</span>
      </div>

      {activity.length > 0 ? (
        <div className="admin-student-activity-list">
          {activity.slice(0, 10).map(entry => (
            <article className="admin-student-activity-item" key={entry.id}>
              <div className="admin-student-activity-dot" />
              <div className="admin-student-activity-content">
                <div className="admin-student-activity-title">
                  <strong>{entry.action}</strong>
                  <span>{entry.studentName}</span>
                </div>
                <p>{entry.details || entry.studentId}</p>
                <small>
                  {entry.studentId} · {Number.isNaN(new Date(entry.timestamp).getTime())
                    ? "Date unavailable"
                    : new Date(entry.timestamp).toLocaleString()}
                </small>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="admin-empty">
          No activity recorded yet. New registrations and admin changes will appear here.
        </div>
      )}
    </section>
    {historyStudent && (
      <div
        className="admin-modal-backdrop"
        onClick={() => setHistoryStudent(null)}
      >
        <section
          className="admin-modal admin-student-history-modal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="student-history-title"
          onClick={(event) => event.stopPropagation()}
        >
          <div className="admin-student-modal-heading">
            <div>
              <div className="admin-eyebrow">STUDENT RECORD</div>
              <h2 id="student-history-title">Activity history</h2>
              <p>{historyStudent.name} · {historyStudent.id}</p>
            </div>
            <button
              className="admin-student-modal-close"
              onClick={() => setHistoryStudent(null)}
              aria-label="Close activity history"
            >
              <X size={19} />
            </button>
          </div>

          {activity.filter(entry => entry.studentId === historyStudent.id).length > 0 ? (
            <div className="admin-student-history-list">
              {activity
                .filter(entry => entry.studentId === historyStudent.id)
                .map(entry => (
                  <article className="admin-student-activity-item" key={entry.id}>
                    <div className="admin-student-activity-dot" />
                    <div className="admin-student-activity-content">
                      <div className="admin-student-activity-title">
                        <strong>{entry.action}</strong>
                      </div>
                      <p>{entry.details || "No additional details."}</p>
                      <small>
                        {Number.isNaN(new Date(entry.timestamp).getTime())
                          ? "Date unavailable"
                          : new Date(entry.timestamp).toLocaleString()}
                      </small>
                    </div>
                  </article>
                ))}
            </div>
          ) : (
            <div className="admin-empty">
              No activity has been recorded for this student yet.
            </div>
          )}

          <div className="admin-modal-actions">
            <button
              className="admin-secondary-btn"
              onClick={() => setHistoryStudent(null)}
            >
              Close
            </button>
          </div>
        </section>
      </div>
    )}
    {selectedStudent && (
      <div className="admin-modal-backdrop" onClick={() => setSelectedStudent(null)}>
        <section
          className="admin-modal admin-student-profile-modal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="student-profile-title"
          onClick={(event) => event.stopPropagation()}
        >
          <div className="admin-student-modal-heading">
            <div>
              <div className="admin-eyebrow">STUDENT RECORD</div>
              <h2 id="student-profile-title">{isEditing ? "Edit student profile" : "Student profile"}</h2>
              <p>{isEditing ? "Update personal and academic information." : "Personal and academic information saved in the directory."}</p>
            </div>
            <button className="admin-student-modal-close" onClick={() => { setSelectedStudent(null); setIsEditing(false); }} aria-label="Close profile">
              <X size={19} />
            </button>
          </div>

          <div className="admin-student-profile-identity">
            <div className="admin-student-profile-avatar">
              {(isEditing ? editForm.name : selectedStudent.name || "S").trim().charAt(0).toUpperCase()}
            </div>
            <div>
              <h3>{isEditing ? editForm.name || "Student" : selectedStudent.name || "Student"}</h3>
              <span>{selectedStudent.id || "Student ID not provided"}</span>
            </div>
            <span className={selectedStudent.status === "Active" ? "admin-status" : "admin-status inactive"}>
              {selectedStudent.status || "Unknown"}
            </span>
          </div>

          {isEditing ? (
            <div className="admin-student-edit-grid">
              <label className="admin-student-edit-field">
                <span>Full name *</span>
                <input value={editForm.name} onChange={e => setEditForm({...editForm, name:e.target.value})} />
              </label>
              <label className="admin-student-edit-field">
                <span>Email address (cannot be changed)</span>
                <input value={selectedStudent.email || ""} disabled />
              </label>
              <label className="admin-student-edit-field">
                <span>Student ID (cannot be changed)</span>
                <input value={selectedStudent.id || ""} disabled />
              </label>
              <label className="admin-student-edit-field">
                <span>Phone number</span>
                <input value={editForm.phone} onChange={e => setEditForm({...editForm, phone:e.target.value})} />
              </label>
              <label className="admin-student-edit-field">
                <span>Location</span>
                <input value={editForm.location} onChange={e => setEditForm({...editForm, location:e.target.value})} />
              </label>
              <label className="admin-student-edit-field">
                <span>Degree / Course</span>
                <input value={editForm.course} onChange={e => setEditForm({...editForm, course:e.target.value})} />
              </label>
              <label className="admin-student-edit-field">
                <span>Department</span>
                <input value={editForm.department} onChange={e => setEditForm({...editForm, department:e.target.value})} />
              </label>
              <label className="admin-student-edit-field">
                <span>Academic year</span>
                <input value={editForm.year} onChange={e => setEditForm({...editForm, year:e.target.value})} />
              </label>
              <label className="admin-student-edit-field">
                <span>Current semester</span>
                <input value={editForm.semester} onChange={e => setEditForm({...editForm, semester:e.target.value})} />
              </label>
              <label className="admin-student-edit-field">
                <span>CGPA (0–10)</span>
                <input type="number" min="0" max="10" step="0.01" value={editForm.cgpa} onChange={e => setEditForm({...editForm, cgpa:e.target.value})} />
              </label>
              <label className="admin-student-edit-field">
                <span>Graduation year</span>
                <input value={editForm.graduation} onChange={e => setEditForm({...editForm, graduation:e.target.value})} />
              </label>
            </div>
          ) : (
            <>
              <div className="admin-student-profile-grid">
                {[
                  ["Email address", selectedStudent.email],
                  ["Phone number", selectedStudent.phone],
                  ["Location", selectedStudent.location],
                  ["Degree / Course", selectedStudent.course],
                  ["Department", selectedStudent.department],
                  ["Academic year", selectedStudent.year],
                  ["Current semester", selectedStudent.semester],
                  ["CGPA", selectedStudent.cgpa],
                  ["Graduation year", selectedStudent.graduation]
                ].map(([label, value]) => (
                  <div className="admin-student-profile-field" key={label}>
                    <span>{label}</span>
                    <strong>{value || "Not provided"}</strong>
                  </div>
                ))}
              </div>

              <div className="admin-student-profile-completion">
                <span>Profile completion</span>
                <strong>
                  {selectedStudent.profileCompletion != null && Number.isFinite(Number(selectedStudent.profileCompletion))
                    ? `${Math.max(0, Math.min(100, Number(selectedStudent.profileCompletion)))}%`
                    : "Not updated"}
                </strong>
                <div className="admin-student-completion-track">
                  <span style={{width: `${selectedStudent.profileCompletion != null && Number.isFinite(Number(selectedStudent.profileCompletion)) ? Math.max(0, Math.min(100, Number(selectedStudent.profileCompletion))) : 0}%`}} />
                </div>
              </div>
            </>
          )}

          <div className="admin-modal-actions">
            {isEditing ? (
              <>
                <button className="admin-secondary-btn" onClick={() => setIsEditing(false)}>Cancel</button>
                <button className="admin-primary-btn" onClick={saveStudentEdits}>
                  <Save size={15} /> Save Changes
                </button>
              </>
            ) : (
              <>
                <button className="admin-secondary-btn" onClick={() => setSelectedStudent(null)}>Close</button>
                <button className="admin-primary-btn" onClick={startEditing}>
                  <Pencil size={15} /> Edit Profile
                </button>
              </>
            )}
          </div>
        </section>
      </div>
    )}
  </main></div>;
}
