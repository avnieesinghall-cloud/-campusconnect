
import { useState } from "react";
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  CalendarDays,
  BriefcaseBusiness,
  ClipboardList,
  Ticket,
  UserRound,
  LifeBuoy,
  Bell,
  Search,
  Menu,
  X,
  Pencil,
  Save,
  Upload,
  GraduationCap,
  Mail,
  MapPin,
  GitBranch,
  Link,
  Plus,
  CheckCircle2,
  FileText,
  Sparkles,
} from "lucide-react";
import "./Profile.css";
import { getStudents, saveStudents } from "../components/adminData";
const initialProfile = {
  avatar: "",
  name: "Avni Singhal",
  email: "avni.singhal@example.com",
  phone: "+91 98765 43210",
  location: "Greater Noida, India",
  studentId: "CC-2026-00124",
  department: "Computer Science & Engineering",
  course: "B.Tech CSE",
  semester: "5th Semester",
  cgpa: "7.0",
  graduation: "2028",
  bio: "Computer Science student passionate about building meaningful digital experiences and exploring full-stack development.",
  github: "https://github.com/avnieesinghall-cloud",
  linkedin: "https://www.linkedin.com/in/avni-singhal-836b85381/",
};

const initialSkills = [
  "Java",
  "Python",
  "JavaScript",
  "React.js",
  "HTML",
  "CSS",
  "Node.js",
  "Express.js",
  "SQL",
  "Git & GitHub",
];

const navigation = [
  { label: "Overview", path: "/", icon: LayoutDashboard },
  { label: "Events", path: "/events", icon: CalendarDays },
  { label: "Placements", path: "/placements", icon: BriefcaseBusiness },
  { label: "My Applications", path: "/applications", icon: ClipboardList },
  { label: "Placement Prep", path: "/placement-prep", icon: GraduationCap },
  { label: "My Passes", path: "/passes", icon: Ticket },
  { label: "My Profile", path: "/profile", icon: UserRound },
];

// Load saved profile.
const readStoredProfile = () => {
  try {
    const saved = JSON.parse(
      localStorage.getItem("ccStudentFullProfile") || "null"
    );

    const placementProfile = JSON.parse(
      localStorage.getItem("ccStudentProfile") || "null"
    );

    return {
      ...initialProfile,
      ...(placementProfile
        ? {
            name: placementProfile.studentName || initialProfile.name,
            studentId: placementProfile.studentId || initialProfile.studentId,
            email: placementProfile.email || initialProfile.email,
            course: placementProfile.course || initialProfile.course,
            cgpa: placementProfile.cgpa || initialProfile.cgpa,
            semester: placementProfile.semester || initialProfile.semester,
            graduation:
              placementProfile.graduation || initialProfile.graduation,
          }
        : {}),
      ...(saved && typeof saved === "object" ? saved : {}),
    };
  } catch {
    return initialProfile;
  }
};

const readStoredSkills = () => {
  try {
    const saved = JSON.parse(
      localStorage.getItem("ccStudentSkills") || "null"
    );

    return Array.isArray(saved) ? saved : initialSkills;
  } catch {
    return initialSkills;
  }
};

function Profile() {
  const [profile, setProfile] = useState(readStoredProfile);
  const [skills, setSkills] = useState(readStoredSkills);
  const [editing, setEditing] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [newSkill, setNewSkill] = useState("");
  const [resume, setResume] = useState(null);
  const [message, setMessage] = useState("");

  const updateField = (field, value) => {
    setProfile((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  // Upload and preview profile photo.
  const handleAvatarUpload = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setMessage("Please select a JPG, PNG or WEBP image.");
      event.target.value = "";
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setMessage("Profile photo must be smaller than 2 MB.");
      event.target.value = "";
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      updateField("avatar", reader.result);
      setMessage("Photo selected! Click Save Changes to keep it.");
    };

    reader.onerror = () => {
      setMessage("Could not read the selected image.");
    };

    reader.readAsDataURL(file);
  };

  const saveProfile = () => {
    try {
      localStorage.setItem(
        "ccStudentFullProfile",
        JSON.stringify(profile)
      );

      localStorage.setItem(
        "ccStudentSkills",
        JSON.stringify(skills)
      );

      const existingPlacementProfile = JSON.parse(
        localStorage.getItem("ccStudentProfile") || "{}"
      );

      localStorage.setItem(
        "ccStudentProfile",
        JSON.stringify({
          ...existingPlacementProfile,
          studentName: profile.name,
          studentId: profile.studentId,
          email: profile.email,
          course: profile.course,
          cgpa: profile.cgpa,
          semester: profile.semester,
          graduation: profile.graduation,
        })
      );

      const existingStudents = getStudents();

      const matchingStudent = existingStudents.find(
        (student) =>
          student.id === profile.studentId ||
          student.email?.trim().toLowerCase() === profile.email?.trim().toLowerCase()
      );

      const completionFields = [
        profile.name, profile.email, profile.phone, profile.location,
        profile.bio, profile.github, profile.linkedin, profile.course,
        profile.department, profile.semester, profile.cgpa, profile.graduation,
      ];

      const profileCompletion = Math.round(
        completionFields.filter((value) => String(value || "").trim()).length /
        completionFields.length * 100
      );

      const semesterNumber = Number.parseInt(profile.semester, 10);
      const studentYear = Number.isFinite(semesterNumber)
        ? Math.ceil(semesterNumber / 2)
        : null;
      const yearSuffix = studentYear === 1 ? "st" : studentYear === 2 ? "nd" : studentYear === 3 ? "rd" : "th";

      const syncedStudent = {
        ...matchingStudent,
        id: profile.studentId || matchingStudent?.id,
        name: profile.name,
        email: profile.email,
        course: profile.course,
        department: profile.department,
        semester: profile.semester,
        year: studentYear ? `${studentYear}${yearSuffix} Year` : matchingStudent?.year || "Not provided",
        cgpa: profile.cgpa,
        phone: profile.phone,
        location: profile.location,
        graduation: profile.graduation,
        profileCompletion,
        status: matchingStudent?.status || "Active",
      };

      const updatedStudents = matchingStudent
        ? existingStudents.map((student) =>
            student.id === matchingStudent.id ? syncedStudent : student
          )
        : [...existingStudents, syncedStudent];

      saveStudents(updatedStudents);

      window.dispatchEvent(
        new Event("campusconnect-profile-updated")
      );

      setEditing(false);
      setMessage("Your profile, photo and skills have been saved.");

      setTimeout(() => setMessage(""), 3000);
    } catch (error) {
      console.error("Could not save student profile:", error);

      setMessage(
        "Could not save your profile. Try a smaller profile photo."
      );
    }
  };

  const addSkill = () => {
    const skill = newSkill.trim();

    if (
      skill &&
      !skills.some(
        (item) => item.toLowerCase() === skill.toLowerCase()
      )
    ) {
      setSkills((previous) => [...previous, skill]);
      setNewSkill("");
    }
  };

  const removeSkill = (skillToRemove) => {
    setSkills((previous) =>
      previous.filter((skill) => skill !== skillToRemove)
    );
  };

  const handleResume = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    const allowedTypes = [
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ];

    if (!allowedTypes.includes(file.type)) {
      setMessage("Please select a PDF or Word document.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setMessage("Your resume must be smaller than 5 MB.");
      event.target.value = "";
      return;
    }

    setResume(file);

    setMessage(
      "Resume selected successfully. It has not been uploaded to a server."
    );
  };

  const completionItems = [
    profile.name,
    profile.email,
    profile.phone,
    profile.location,
    profile.bio,
    profile.github,
    profile.linkedin,
    skills.length > 0,
    resume,
  ];

  const completion = Math.round(
    (completionItems.filter(Boolean).length /
      completionItems.length) *
      100
  );

  return (
    <div className="profile-layout">
      {mobileMenu && (
        <button
          className="profile-sidebar-backdrop"
          aria-label="Close navigation"
          onClick={() => setMobileMenu(false)}
        />
      )}

      <aside
        className={`profile-sidebar ${
          mobileMenu ? "profile-sidebar-open" : ""
        }`}
      >
        <div className="profile-brand">
          <div className="profile-brand-icon"><GraduationCap size={23} /></div>

          <div>
            <h2>campusconnect</h2>
            <span>CAMPUS, CONNECTED.</span>
          </div>

          <button
            className="profile-close-menu"
            onClick={() => setMobileMenu(false)}
            aria-label="Close menu"
          >
            <X size={20} />
          </button>
        </div>

        <div className="profile-workspace-label">WORKSPACE</div>

        <nav className="profile-nav">
          {navigation.map(({ label, path, icon: Icon }) => (
            <NavLink
              key={path}
              to={path}
              end={path === "/"}
              onClick={() => setMobileMenu(false)}
              className={({ isActive }) =>
                `profile-nav-link ${isActive ? "active" : ""}`
              }
            >
              <Icon size={19} />
              <span>{label}</span>
              {label === "Events" && <small>4</small>}
            </NavLink>
          ))}
        </nav>

        <div className="profile-sidebar-bottom">
          <div className="profile-help-card">
            <div className="profile-help-icon">
              <LifeBuoy size={19} />
            </div>

            <div>
              <strong>Need help?</strong>
              <span>We're here for you.</span>
            </div>
          </div>

          <div className="profile-sidebar-user">
            <div className="profile-avatar-small">
              {profile.avatar ? (
                <img src={profile.avatar} alt="Profile" />
              ) : (
                "AS"
              )}
            </div>

            <div>
              <strong>{profile.name}</strong>
              <span>Student · CSE</span>
            </div>

            <UserRound size={17} />
          </div>
        </div>
      </aside>

      <main className="profile-main">
        <header className="profile-topbar">
          <div className="profile-topbar-left">
            <button
              className="profile-menu-button"
              onClick={() => setMobileMenu(true)}
              aria-label="Open navigation"
            >
              <Menu size={22} />
            </button>

            <div className="profile-breadcrumb">
              Workspace <span>/</span> <strong>My Profile</strong>
            </div>
          </div>

          <div className="profile-topbar-actions">
            <div className="profile-search">
              <Search size={17} />
              <input
                placeholder="Search anything..."
                aria-label="Search"
              />
              <kbd>Ctrl + K</kbd>
            </div>

            <button
              className="profile-notification"
              aria-label="Notifications"
            >
              <Bell size={19} />
              <i />
            </button>

            <div className="profile-top-avatar">
              {profile.avatar ? (
                <img src={profile.avatar} alt="Profile" />
              ) : (
                "AS"
              )}
            </div>
          </div>
        </header>

        <div className="profile-content">
          <section className="profile-heading">
            <div>
              <div className="profile-eyebrow">
                <Sparkles size={15} /> YOUR CAMPUS IDENTITY
              </div>

              <h1>
                My Profile<span>.</span>
              </h1>

              <p>
                Make your profile stand out and let opportunities find you.
              </p>
            </div>

            <button
              className={`profile-edit-button ${
                editing ? "profile-save-button" : ""
              }`}
              onClick={
                editing ? saveProfile : () => setEditing(true)
              }
            >
              {editing ? <Save size={17} /> : <Pencil size={17} />}
              {editing ? "Save Changes" : "Edit Profile"}
            </button>
          </section>

          {message && (
            <div className="profile-message">
              <CheckCircle2 size={18} />
              {message}
            </div>
          )}

          <section className="profile-hero-card">
            <div className="profile-hero-decoration profile-decoration-one" />
            <div className="profile-hero-decoration profile-decoration-two" />

            <div className="profile-hero-main">
              <label
                className="profile-avatar-large profile-avatar-upload"
                title="Change profile photo"
              >
                {profile.avatar ? (
                  <img src={profile.avatar} alt="Your profile" />
                ) : (
                  "AS"
                )}

                <span className="profile-avatar-overlay">
                  <Pencil size={18} />
                </span>

                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleAvatarUpload}
                  aria-label="Upload profile photo"
                />
              </label>

              <div className="profile-hero-info">
                <div className="profile-student-badge">
                  <CheckCircle2 size={14} /> STUDENT PROFILE
                </div>

                <h2>{profile.name}</h2>

                <p>
                  {profile.course} · {profile.department}
                </p>

                <div className="profile-hero-meta">
                  <span>
                    <MapPin size={15} /> {profile.location}
                  </span>

                  <span>
                    <Mail size={15} /> {profile.email}
                  </span>
                </div>
              </div>
            </div>

            <div className="profile-hero-id">
              <span>STUDENT ID</span>
              <strong>{profile.studentId}</strong>

              <div className="profile-id-status">
                <i /> ACTIVE STUDENT
              </div>
            </div>
          </section>

          <section className="profile-completion-card">
            <div className="profile-completion-top">
              <div>
                <span className="profile-section-kicker">
                  PROFILE STRENGTH
                </span>

                <h3>You're building a great profile!</h3>

                <p>
                  Complete your details to make your profile more discoverable.
                </p>
              </div>

              <div className="profile-completion-percent">
                {completion}%
              </div>
            </div>

            <div className="profile-progress-track">
              <div style={{ width: `${completion}%` }} />
            </div>

            <div className="profile-completion-footer">
              <span>
                <CheckCircle2 size={15} /> Keep your information up to date
              </span>

              <span>
                {completionItems.filter(Boolean).length} of{" "}
                {completionItems.length} completed
              </span>
            </div>
          </section>

          <div className="profile-grid">
            <div className="profile-left-column">
              <section className="profile-panel">
                <div className="profile-panel-heading">
                  <div className="profile-panel-icon blue">
                    <UserRound size={19} />
                  </div>

                  <div>
                    <h3>Personal Information</h3>
                    <p>Your basic contact details</p>
                  </div>
                </div>

                <div className="profile-fields-grid">
                  <label className="profile-field">
                    Full Name
                    <input
                      value={profile.name}
                      disabled={!editing}
                      onChange={(e) =>
                        updateField("name", e.target.value)
                      }
                    />
                  </label>

                  <label className="profile-field">
                    Email Address
                    <input
                      type="email"
                      value={profile.email}
                      disabled={!editing}
                      onChange={(e) =>
                        updateField("email", e.target.value)
                      }
                    />
                  </label>

                  <label className="profile-field">
                    Phone Number
                    <input
                      value={profile.phone}
                      disabled={!editing}
                      onChange={(e) =>
                        updateField("phone", e.target.value)
                      }
                    />
                  </label>

                  <label className="profile-field">
                    Location
                    <input
                      value={profile.location}
                      disabled={!editing}
                      onChange={(e) =>
                        updateField("location", e.target.value)
                      }
                    />
                  </label>
                </div>

                <label className="profile-field profile-bio-field">
                  About Me
                  <textarea
                    rows="4"
                    value={profile.bio}
                    disabled={!editing}
                    onChange={(e) =>
                      updateField("bio", e.target.value)
                    }
                  />
                </label>
              </section>

              <section className="profile-panel">
                <div className="profile-panel-heading">
                  <div className="profile-panel-icon purple">
                    <GraduationCap size={20} />
                  </div>

                  <div>
                    <h3>Academic Information</h3>
                    <p>Your education details</p>
                  </div>
                </div>

                <div className="profile-fields-grid">
                  <label className="profile-field">
                    Student ID
                    <input value={profile.studentId} disabled />
                  </label>

                  <label className="profile-field">
                    Degree
                    <input
                      value={profile.course}
                      disabled={!editing}
                      onChange={(e) =>
                        updateField("course", e.target.value)
                      }
                    />
                  </label>

                  <label className="profile-field">
                    Department
                    <input
                      value={profile.department}
                      disabled={!editing}
                      onChange={(e) =>
                        updateField("department", e.target.value)
                      }
                    />
                  </label>

                  <label className="profile-field">
                    Current Semester
                    <input
                      value={profile.semester}
                      disabled={!editing}
                      onChange={(e) =>
                        updateField("semester", e.target.value)
                      }
                    />
                  </label>

                  <label className="profile-field">
                    Current CGPA
                    <input
                      value={profile.cgpa}
                      disabled={!editing}
                      onChange={(e) =>
                        updateField("cgpa", e.target.value)
                      }
                    />
                  </label>

                  <label className="profile-field">
                    Graduation Year
                    <input
                      value={profile.graduation}
                      disabled={!editing}
                      onChange={(e) =>
                        updateField("graduation", e.target.value)
                      }
                    />
                  </label>
                </div>
              </section>

              <section className="profile-panel">
                <div className="profile-panel-heading">
                  <div className="profile-panel-icon orange">
                    <Sparkles size={19} />
                  </div>

                  <div>
                    <h3>Skills & Expertise</h3>
                    <p>Showcase what you can do</p>
                  </div>
                </div>

                <div className="profile-skills-list">
                  {skills.map((skill) => (
                    <span className="profile-skill" key={skill}>
                      {skill}

                      {editing && (
                        <button
                          onClick={() => removeSkill(skill)}
                          aria-label={`Remove ${skill}`}
                        >
                          <X size={13} />
                        </button>
                      )}
                    </span>
                  ))}
                </div>

                {editing && (
                  <div className="profile-add-skill">
                    <input
                      value={newSkill}
                      onChange={(e) => setNewSkill(e.target.value)}
                      onKeyDown={(e) =>
                        e.key === "Enter" && addSkill()
                      }
                      placeholder="Add a new skill..."
                    />

                    <button onClick={addSkill}>
                      <Plus size={17} /> Add
                    </button>
                  </div>
                )}
              </section>
            </div>

            <div className="profile-right-column">
              <section className="profile-panel profile-resume-panel">
                <div className="profile-panel-heading">
                  <div className="profile-panel-icon green">
                    <FileText size={19} />
                  </div>

                  <div>
                    <h3>My Resume</h3>
                    <p>Your professional snapshot</p>
                  </div>
                </div>

                <div className="profile-resume-preview">
                  <div className="profile-resume-file-icon">
                    <FileText size={25} />
                  </div>

                  <div className="profile-resume-file-info">
                    <strong>
                      {resume ? resume.name : "Upload your resume"}
                    </strong>

                    <span>
                      {resume
                        ? `${(resume.size / 1024).toFixed(0)} KB`
                        : "PDF or Word · Maximum 5 MB"}
                    </span>
                  </div>

                  {resume && (
                    <CheckCircle2
                      size={19}
                      className="profile-resume-check"
                    />
                  )}
                </div>

                <label className="profile-upload-button">
                  <Upload size={17} />
                  {resume ? "Choose another file" : "Upload Resume"}

                  <input
                    type="file"
                    accept=".pdf,.doc,.docx"
                    onChange={handleResume}
                  />
                </label>

                <p className="profile-upload-note">
                  Your selected file stays in this browser session; it is not
                  uploaded to a server.
                </p>
              </section>

              <section className="profile-panel">
                <div className="profile-panel-heading">
                  <div className="profile-panel-icon dark">
                    <Link size={19} />
                  </div>

                  <div>
                    <h3>Social Profiles</h3>
                    <p>Connect your online presence</p>
                  </div>
                </div>

                <label className="profile-field profile-social-field">
                  <span>
                    <GitBranch size={16} /> GitHub
                  </span>

                  <input
                    value={profile.github}
                    disabled={!editing}
                    onChange={(e) =>
                      updateField("github", e.target.value)
                    }
                  />
                </label>

                <label className="profile-field profile-social-field">
                  <span>
                    <Link size={16} /> LinkedIn
                  </span>

                  <input
                    value={profile.linkedin}
                    disabled={!editing}
                    onChange={(e) =>
                      updateField("linkedin", e.target.value)
                    }
                  />
                </label>
              </section>

              <section className="profile-tip-card">
                <div className="profile-tip-icon">
                  <Sparkles size={20} />
                </div>

                <span>QUICK TIP</span>

                <h3>Make your next opportunity count.</h3>

                <p>
                  A complete profile helps recruiters understand your skills
                  and experience.
                </p>

                <NavLink to="/placements">
                  Explore opportunities <span>↗</span>
                </NavLink>
              </section>
            </div>
          </div>

          <footer className="profile-footer">
            <span>
              © 2026 CampusConnect. Built for campus life.
            </span>

            <span>
              Made with <span className="profile-heart">♥</span> for students.
            </span>
          </footer>
        </div>
      </main>
    </div>
  );
}

export default Profile;
