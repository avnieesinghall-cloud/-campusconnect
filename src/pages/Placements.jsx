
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
  MapPin,
  Clock3,
  ArrowUpRight,
  SlidersHorizontal,
  CheckCircle2,
  Sparkles,
  ChevronRight,
  GraduationCap,
  IndianRupee,
  Building2,
  Briefcase,
  FileText,
  Upload,
  UserRound,
  Mail,
  Hash,
  AlertCircle,
  Download,
} from "lucide-react";
import { getPlacements } from "../components/adminData";
import "./Placements.css";

const APPLICATIONS_KEY = "ccStudentPlacementApplications";
const PLACEMENT_SUBMISSIONS_KEY = "ccPlacementApplications";
const PROFILE_KEY = "ccStudentProfile";

const DEFAULT_PROFILE = {
  studentName: "Avni Singhal",
  studentId: "CC-2026-00124",
  email: "avni.singhal@example.com",
  course: "B.Tech CSE",
  cgpa: "7.0",
};

const readApplications = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(APPLICATIONS_KEY));
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
};

const readProfile = () => {
  try {
    const placement = JSON.parse(
      localStorage.getItem(PROFILE_KEY) || "null"
    );
    const saved = JSON.parse(
      localStorage.getItem("ccStudentFullProfile") || "null"
    );

    return {
      ...DEFAULT_PROFILE,
      ...(placement && typeof placement === "object" ? placement : {}),
      ...(saved && typeof saved === "object"
        ? {
            studentName: saved.name || DEFAULT_PROFILE.studentName,
            studentId: saved.studentId || DEFAULT_PROFILE.studentId,
            email: saved.email || DEFAULT_PROFILE.email,
            course: saved.course || DEFAULT_PROFILE.course,
            cgpa: saved.cgpa || DEFAULT_PROFILE.cgpa,
            avatar: saved.avatar || "",
          }
        : {}),
    };
  } catch {
    return DEFAULT_PROFILE;
  }
};

const initialJobs = [
  {
    id: 1,
    company: "Google",
    initials: "G",
    logoClass: "google",
    role: "Software Engineering Intern",
    type: "Internship",
    location: "Bengaluru, India",
    mode: "Hybrid",
    package: "â‚¹45 LPA",
    stipend: "â‚¹1,25,000 / month",
    cgpa: 8.0,
    deadline: "22 Dec 2026",
    posted: "2 days ago",
    skills: ["Java", "DSA", "Problem Solving"],
    description:
      "Work with engineering teams to develop scalable software solutions. Collaborate with experienced engineers, solve technical challenges, and contribute to products used by millions of people.",
    about:
      "Google builds products and services that help people around the world access information and technology.",
    tag: "TOP OPPORTUNITY",
  },
  {
    id: 2,
    company: "Microsoft",
    initials: "M",
    logoClass: "microsoft",
    role: "Frontend Developer Intern",
    type: "Internship",
    location: "Hyderabad, India",
    mode: "Hybrid",
    package: "â‚¹32 LPA",
    stipend: "â‚¹90,000 / month",
    cgpa: 7.5,
    deadline: "25 Dec 2026",
    posted: "1 day ago",
    skills: ["React", "JavaScript", "CSS"],
    description:
      "Help build accessible, responsive, and high-performance user experiences. Work alongside product and engineering teams to ship meaningful frontend features.",
    about:
      "Microsoft develops software, cloud services, and technology products for individuals and organizations.",
    tag: "TRENDING",
  },
  {
    id: 3,
    company: "Adobe",
    initials: "A",
    logoClass: "adobe",
    role: "Product Engineering Intern",
    type: "Internship",
    location: "Noida, India",
    mode: "On-site",
    package: "â‚¹28 LPA",
    stipend: "â‚¹75,000 / month",
    cgpa: 7.0,
    deadline: "28 Dec 2026",
    posted: "3 days ago",
    skills: ["C++", "Java", "OOPS"],
    description:
      "Contribute to product engineering initiatives and help create intuitive digital experiences. Learn from experienced developers while solving real-world engineering problems.",
    about:
      "Adobe creates digital media, creativity, and document productivity software.",
    tag: "GOOD MATCH",
  },
  {
    id: 4,
    company: "Amazon",
    initials: "a",
    logoClass: "amazon",
    role: "SDE Intern",
    type: "Internship",
    location: "Bengaluru, India",
    mode: "On-site",
    package: "â‚¹40 LPA",
    stipend: "â‚¹1,00,000 / month",
    cgpa: 7.5,
    deadline: "30 Dec 2026",
    posted: "4 days ago",
    skills: ["Java", "Python", "DSA"],
    description:
      "Build customer-focused software and work on distributed systems, scalable applications, and engineering problems in a collaborative environment.",
    about:
      "Amazon is a global technology company focused on e-commerce, cloud computing, and digital services.",
    tag: "POPULAR",
  },
  {
    id: 5,
    company: "Deloitte",
    initials: "D",
    logoClass: "deloitte",
    role: "Technology Analyst Intern",
    type: "Internship",
    location: "Gurugram, India",
    mode: "Hybrid",
    package: "â‚¹12 LPA",
    stipend: "â‚¹35,000 / month",
    cgpa: 7.0,
    deadline: "04 Jan 2027",
    posted: "5 days ago",
    skills: ["SQL", "Python", "Communication"],
    description:
      "Support technology consulting projects, collaborate with teams, and develop solutions for business and technology challenges.",
    about:
      "Deloitte provides professional services across consulting, technology, audit, and related areas.",
    tag: "NEW",
  },
  {
    id: 6,
    company: "Infosys",
    initials: "I",
    logoClass: "infosys",
    role: "Systems Engineer",
    type: "Full-time",
    location: "Noida, India",
    mode: "On-site",
    package: "â‚¹6.5 LPA",
    stipend: "Full-time role",
    cgpa: 6.0,
    deadline: "10 Jan 2027",
    posted: "1 week ago",
    skills: ["Java", "SQL", "OOPS"],
    description:
      "Start your technology career by working on software development, enterprise applications, and digital transformation projects.",
    about:
      "Infosys is an IT services and consulting company delivering technology solutions to businesses.",
    tag: "ENTRY LEVEL",
  },
];

const formatAdminJob = (job) => {
  const cgpaMatch = String(job.eligibility || "").match(/\d+(\.\d+)?/);
  const deadlineDate = new Date(`${job.deadline}T00:00:00`);

  const formattedDeadline =
    !job.deadline || Number.isNaN(deadlineDate.getTime())
      ? job.deadline || "Not specified"
      : deadlineDate.toLocaleDateString("en-IN", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        });

  const company = job.company || "Campus Recruiter";

  return {
    id: `admin-${job.id}`,
    adminId: job.id,
    isAdminJob: true,
    company,
    initials: company.charAt(0).toUpperCase(),
    logoClass: "generic",
    role: job.role || "Placement Opportunity",
    type: job.type || "Internship",
    location: job.location || "Not specified",
    mode: job.mode || "Not specified",
    package: job.package || "Not specified",
    stipend:
      job.type === "Internship"
        ? job.package || "Not specified"
        : "Full-time role",
    cgpa: cgpaMatch ? Number(cgpaMatch[0]) : 0,
    deadline: formattedDeadline,
    posted: "Recently added",
    skills: Array.isArray(job.skills) ? job.skills : [],
    description:
      job.description ||
      `${company} is offering a ${job.role || "placement"} opportunity. Check the eligibility criteria and application deadline before applying.`,
    about: job.about || `${company} placement opportunity.`,
    tag: "CAMPUS OPPORTUNITY",
  };
};

export const loadAllJobs = () => {
  try {
    const adminJobs = getPlacements()
      .filter(
        (job) => job.status !== "Closed" && job.status !== "Cancelled"
      )
      .map(formatAdminJob);

    return [...initialJobs, ...adminJobs];
  } catch (error) {
    console.error("Could not load admin placements:", error);
    return initialJobs;
  }
};

const jobTypes = ["All Opportunities", "Internship", "Full-time"];

function Placements() {
  const [jobs, setJobs] = useState(loadAllJobs);
  const [applications, setApplications] = useState(readApplications);
  const [profile, setProfile] = useState(readProfile);

  useEffect(() => {
    const syncProfile = () => setProfile(readProfile());

    window.addEventListener("campusconnect-profile-updated", syncProfile);
    window.addEventListener("storage", syncProfile);

    return () => {
      window.removeEventListener("campusconnect-profile-updated", syncProfile);
      window.removeEventListener("storage", syncProfile);
    };
  }, []);
  const [activeType, setActiveType] = useState("All Opportunities");
  const [search, setSearch] = useState("");
  const [selectedJob, setSelectedJob] = useState(null);
  const [applicationJob, setApplicationJob] = useState(null);
  const [showAppliedOnly, setShowAppliedOnly] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notice, setNotice] = useState("");
  const [resume, setResume] = useState(null);
  const [resumeError, setResumeError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const studentCgpa = Number(profile.cgpa) || 0;

  useEffect(() => {
    const refreshJobs = () => setJobs(loadAllJobs());

    refreshJobs();
    window.addEventListener("storage", refreshJobs);
    window.addEventListener("ccAdminPlacementsUpdated", refreshJobs);

    return () => {
      window.removeEventListener("storage", refreshJobs);
      window.removeEventListener("ccAdminPlacementsUpdated", refreshJobs);
    };
  }, []);

  const filteredJobs = useMemo(() => {
    return jobs.filter((job) => {
      const matchesType =
        activeType === "All Opportunities" || job.type === activeType;

      const searchText = search.toLowerCase().trim();

      const matchesSearch =
        job.company.toLowerCase().includes(searchText) ||
        job.role.toLowerCase().includes(searchText) ||
        job.skills.some((skill) =>
          skill.toLowerCase().includes(searchText)
        ) ||
        job.location.toLowerCase().includes(searchText);

      const matchesApplied =
        !showAppliedOnly || applications.includes(job.id);

      return matchesType && matchesSearch && matchesApplied;
    });
  }, [jobs, activeType, search, showAppliedOnly, applications]);

  const eligibleCount = jobs.filter(
    (job) => studentCgpa >= job.cgpa
  ).length;

  const updateProfile = (field, value) => {
    setProfile((current) => ({ ...current, [field]: value }));
  };

  const openApplicationForm = (job) => {
    if (applications.includes(job.id)) {
      setNotice(`You've already applied for ${job.company}.`);
      return;
    }

    if (studentCgpa < job.cgpa) {
      setNotice(
        `Your CGPA of ${studentCgpa.toFixed(1)} does not meet the ${job.cgpa.toFixed(1)} requirement.`
      );
      return;
    }

    setResume(null);
    setResumeError("");
    setApplicationJob(job);
  };

  const handleResumeChange = (event) => {
    const file = event.target.files?.[0];

    setResumeError("");
    setResume(null);

    if (!file) return;

    if (file.type !== "application/pdf") {
      setResumeError("Please upload your resume in PDF format.");
      event.target.value = "";
      return;
    }

    if (file.size > 1024 * 1024) {
      setResumeError("Resume must be 1 MB or smaller for this demo.");
      event.target.value = "";
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      setResume({
        name: file.name,
        type: file.type,
        size: file.size,
        data: reader.result,
      });
    };

    reader.onerror = () => {
      setResumeError("Could not read this file. Please try again.");
    };

    reader.readAsDataURL(file);
  };

  const handleApplicationSubmit = (event) => {
    event.preventDefault();

    if (!applicationJob || submitting) return;

    const requiredFields = [
      profile.studentName,
      profile.studentId,
      profile.email,
      profile.course,
      profile.cgpa,
    ];

    if (requiredFields.some((value) => !String(value).trim())) {
      setNotice("Please complete all your student profile details.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profile.email)) {
      setNotice("Please enter a valid email address.");
      return;
    }

    const cgpa = Number(profile.cgpa);

    if (!Number.isFinite(cgpa) || cgpa < 0 || cgpa > 10) {
      setNotice("Please enter a valid CGPA between 0 and 10.");
      return;
    }

    if (cgpa < applicationJob.cgpa) {
      setNotice(
        `This opportunity requires ${applicationJob.cgpa.toFixed(1)} CGPA or above.`
      );
      return;
    }

    if (!resume) {
      setResumeError("Please upload your PDF resume before submitting.");
      return;
    }

    setSubmitting(true);

    const application = {
      id: `APP-${Date.now()}`,
      studentId: profile.studentId.trim(),
      studentName: profile.studentName.trim(),
      email: profile.email.trim(),
      course: profile.course.trim(),
      cgpa,

      placementId: applicationJob.adminId || applicationJob.id,
      jobId: applicationJob.id,
      company: applicationJob.company,
      role: applicationJob.role,
      type: applicationJob.type,
      package: applicationJob.package,

      resume: {
        name: resume.name,
        type: resume.type,
        size: resume.size,
        data: resume.data,
      },

      eligibility: {
        eligible: cgpa >= applicationJob.cgpa,
        studentCgpa: cgpa,
        requiredCgpa: applicationJob.cgpa,
        verifiedAt: new Date().toISOString(),
      },

      appliedAt: new Date().toISOString(),
      status: "Pending",
    };

    try {
      const savedApplications = JSON.parse(
        localStorage.getItem(PLACEMENT_SUBMISSIONS_KEY) || "[]"
      );

      if (!Array.isArray(savedApplications)) {
        throw new Error("Invalid application data");
      }

      if (
        savedApplications.some(
          (item) =>
            item.jobId === applicationJob.id &&
            item.studentId === application.studentId
        )
      ) {
        setNotice("You have already submitted an application for this role.");
        setSubmitting(false);
        return;
      }

      const updatedRecords = [...savedApplications, application];

      // Save the application record.
      localStorage.setItem(
        PLACEMENT_SUBMISSIONS_KEY,
        JSON.stringify(updatedRecords)
      );
      window.dispatchEvent(new CustomEvent("ccPlacementApplicationsUpdated"));

      // Save the reusable student profile.
      localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));

      // Update the student's application tracking.
      const updatedApplications = [...applications, applicationJob.id];

      localStorage.setItem(
        APPLICATIONS_KEY,
        JSON.stringify(updatedApplications)
      );

      setApplications(updatedApplications);
      setApplicationJob(null);
      setSelectedJob(null);
      setResume(null);
      setNotice(
        `Application submitted successfully for ${applicationJob.role} at ${applicationJob.company}!`
      );
    } catch (error) {
      console.error("Could not save application:", error);
      setNotice(
        "Could not save your application. Storage may be full. Please try a smaller PDF."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const closeNotice = () => setNotice("");

  return (
    <div className="placements-app">
      {sidebarOpen && (
        <button
          className="placements-backdrop"
          aria-label="Close navigation"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside className={`placements-sidebar ${sidebarOpen ? "open" : ""}`}>
        <div className="placements-brand">
          <div className="placements-brand-icon">
            <GraduationCap size={23} />
          </div>
          <div>
            <h2>campusconnect</h2>
            <span>CAMPUS, CONNECTED.</span>
          </div>
          <button
            className="placements-mobile-close"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close menu"
          >
            <X size={20} />
          </button>
        </div>

        <div className="placements-workspace-label">WORKSPACE</div>

        <nav className="placements-nav">
          <NavLink to="/" end onClick={() => setSidebarOpen(false)}>
            <LayoutDashboard size={19} />
            <span>Overview</span>
          </NavLink>

          <NavLink to="/events" onClick={() => setSidebarOpen(false)}>
            <CalendarDays size={19} />
            <span>Events</span>
            <span className="placements-nav-count">4</span>
          </NavLink>

          <NavLink to="/placements" onClick={() => setSidebarOpen(false)}>
            <BriefcaseBusiness size={19} />
            <span>Placements</span>
          </NavLink>

          <NavLink to="/applications" onClick={() => setSidebarOpen(false)}>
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

        <div className="placements-sidebar-bottom">
          <div className="placements-help-card">
            <div className="placements-help-icon">
              <LifeBuoy size={19} />
            </div>
            <strong>Need a hand?</strong>
            <p>Get help with your placement journey and applications.</p>
            <button
              onClick={() => setNotice("Placement support is coming soon!")}
            >
              Get support <ArrowUpRight size={14} />
            </button>
          </div>

          <div className="placements-profile">
            <div className="placements-avatar">
              {profile.avatar ? (
                <img src={profile.avatar} alt={profile.studentName} />
              ) : (
                (profile.studentName || "AS")
                  .split(" ")
                  .map((part) => part[0])
                  .join("")
                  .slice(0, 2)
                  .toUpperCase()
              )}
            </div>
            <div className="placements-profile-info">
              <strong>{profile.studentName}</strong>
              <span>Student Â· {profile.course}</span>
            </div>
            <span className="placements-profile-dot" />
          </div>
        </div>
      </aside>

      <main className="placements-main">
        <header className="placements-topbar">
          <div className="placements-topbar-left">
            <button
              className="placements-menu-button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation"
            >
              <Menu size={21} />
            </button>
            <span>Workspace</span>
            <ChevronRight size={15} />
            <strong>Placements</strong>
          </div>

          <div className="placements-topbar-right">
            <div className="placements-topbar-date">
              <CalendarDays size={16} />
              <span>December 2026</span>
            </div>
            <button
              className="placements-notification"
              aria-label="Notifications"
              onClick={() =>
                setNotice("You're all caught up on notifications!")
              }
            >
              <Bell size={19} />
              <i />
            </button>
            <div className="placements-top-avatar">
              {profile.avatar ? (
                <img src={profile.avatar} alt={profile.studentName} />
              ) : (
                (profile.studentName || "AS")
                  .split(" ")
                  .map((part) => part[0])
                  .join("")
                  .slice(0, 2)
                  .toUpperCase()
              )}
            </div>
          </div>
        </header>

        <div className="placements-content">
          <section className="placements-heading">
            <div>
              <div className="placements-eyebrow">
                <Sparkles size={14} /> YOUR CAREER STARTS HERE
              </div>
              <h1>Find your <span>next opportunity.</span></h1>
              <p>
                Discover internships and jobs, explore companies, and take
                the next step towards your dream career.
              </p>
            </div>
            <div className="placements-heading-art">
              <div className="placements-art-circle">
                <BriefcaseBusiness size={36} />
              </div>
              <span>Dream. Apply. Achieve. âœ¦</span>
            </div>
          </section>

          <section className="placements-hero">
            <div className="placements-hero-content">
              <span className="placements-hero-tag">
                <Sparkles size={13} /> YOUR FUTURE, UNLOCKED
              </span>
              <h2>Big dreams deserve<br />bigger opportunities.</h2>
              <p>
                Find opportunities that match your skills, make your mark,
                and turn your campus journey into a career story.
              </p>
              <button
                onClick={() =>
                  document
                    .getElementById("placement-list")
                    ?.scrollIntoView({ behavior: "smooth" })
                }
              >
                Explore opportunities <ArrowUpRight size={16} />
              </button>
            </div>
            <div className="placements-hero-art">
              <div className="placements-hero-orbit orbit-one" />
              <div className="placements-hero-orbit orbit-two" />
              <div className="placements-hero-symbol">
                <GraduationCap size={66} />
              </div>
              <div className="placements-floating-card">
                <CheckCircle2 size={17} />
                <span>Career-ready starts here</span>
              </div>
            </div>
          </section>

          <section className="placements-stats">
            <div className="placements-stat-card">
              <div className="placements-stat-icon blue">
                <Briefcase size={20} />
              </div>
              <div>
                <strong>{jobs.length}</strong>
                <span>Open opportunities</span>
              </div>
            </div>

            <div className="placements-stat-card">
              <div className="placements-stat-icon purple">
                <FileText size={20} />
              </div>
              <div>
                <strong>{applications.length.toString().padStart(2, "0")}</strong>
                <span>My applications</span>
              </div>
            </div>

            <div className="placements-stat-card">
              <div className="placements-stat-icon green">
                <CheckCircle2 size={20} />
              </div>
              <div>
                <strong>{eligibleCount}</strong>
                <span>CGPA eligible roles</span>
              </div>
            </div>
          </section>

          <section className="placements-list-section" id="placement-list">
            <div className="placements-section-heading">
              <div>
                <span className="placements-section-kicker">
                  EXPLORE YOUR OPTIONS
                </span>
                <h2>Latest opportunities</h2>
                <p>
                  Find a role that matches your interests and career goals.
                </p>
              </div>

              <button
                className={`placements-applied-toggle ${
                  showAppliedOnly ? "active" : ""
                }`}
                onClick={() => setShowAppliedOnly((value) => !value)}
              >
                <FileText size={16} />
                My applications
              </button>
            </div>

            <div className="placements-toolbar">
              <div className="placements-search">
                <Search size={19} />
                <input
                  type="text"
                  placeholder="Search companies, roles, skills..."
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                />
                {search && (
                  <button
                    aria-label="Clear search"
                    onClick={() => setSearch("")}
                  >
                    <X size={16} />
                  </button>
                )}
              </div>

              <div className="placements-filter-label">
                <SlidersHorizontal size={16} />
                <span>Filter by type</span>
              </div>
            </div>

            <div className="placements-categories">
              {jobTypes.map((type) => (
                <button
                  key={type}
                  className={activeType === type ? "active" : ""}
                  onClick={() => setActiveType(type)}
                >
                  {type}
                </button>
              ))}
            </div>

            <div className="placements-results-row">
              <span>
                Showing <strong>{filteredJobs.length}</strong> opportunities
              </span>
              <span>Sorted by latest</span>
            </div>

            {filteredJobs.length > 0 ? (
              <div className="placements-grid">
                {filteredJobs.map((job) => {
                  const isApplied = applications.includes(job.id);
                  const isEligible = studentCgpa >= job.cgpa;

                  return (
                    <article className="placement-card" key={job.id}>
                      <div className="placement-card-top">
                        <div className={`placement-company-logo ${job.logoClass}`}>
                          {job.initials}
                        </div>
                        <div className="placement-company-info">
                          <strong>{job.company}</strong>
                          <span>{job.posted}</span>
                        </div>
                        <span className="placement-card-tag">{job.tag}</span>
                      </div>

                      <h3>{job.role}</h3>

                      <div className="placement-type-row">
                        <span>{job.type}</span>
                        <span>{job.mode}</span>
                      </div>

                      <div className="placement-card-details">
                        <span>
                          <MapPin size={15} /> {job.location}
                        </span>
                        <span>
                          <GraduationCap size={15} /> {job.cgpa.toFixed(1)}+ CGPA
                        </span>
                        <span>
                          <Clock3 size={15} /> Deadline: {job.deadline}
                        </span>
                      </div>

                      <div className="placement-package">
                        <div>
                          <span>PACKAGE</span>
                          <strong>{job.package}</strong>
                        </div>
                        <div className="placement-stipend">
                          <span>STIPEND</span>
                          <strong>{job.stipend}</strong>
                        </div>
                      </div>

                      <div className="placement-card-bottom">
                        <span
                          className={`placement-eligibility ${
                            isEligible ? "eligible" : "not-eligible"
                          }`}
                        >
                          {isEligible ? (
                            <CheckCircle2 size={14} />
                          ) : (
                            <GraduationCap size={14} />
                          )}
                          {isEligible
                            ? "CGPA eligible"
                            : "CGPA requirement not met"}
                        </span>
                        <button
                          className="placement-details-button"
                          onClick={() => setSelectedJob(job)}
                          aria-label={`View ${job.company} job details`}
                        >
                          <ArrowUpRight size={18} />
                        </button>
                      </div>

                      <button
                        className={`placement-apply-button ${
                          isApplied ? "applied" : ""
                        }`}
                        onClick={() => openApplicationForm(job)}
                        disabled={!isEligible && !isApplied}
                      >
                        {isApplied ? (
                          <>
                            <CheckCircle2 size={16} /> Applied
                          </>
                        ) : !isEligible ? (
                          "Not eligible"
                        ) : (
                          <>
                            Apply now <ArrowUpRight size={16} />
                          </>
                        )}
                      </button>
                    </article>
                  );
                })}
              </div>
            ) : (
              <div className="placements-empty">
                <div><Search size={27} /></div>
                <h3>No opportunities found</h3>
                <p>Try a different search or update your filters.</p>
                <button
                  onClick={() => {
                    setSearch("");
                    setActiveType("All Opportunities");
                    setShowAppliedOnly(false);
                  }}
                >
                  Clear filters
                </button>
              </div>
            )}
          </section>

          <section className="placements-tip">
            <div className="placements-tip-icon">
              <Sparkles size={20} />
            </div>
            <div>
              <strong>A little career tip</strong>
              <p>
                Keep your resume updated, practise your DSA fundamentals,
                and showcase your projects to stand out in applications.
              </p>
            </div>
          </section>

          <footer className="placements-footer">
            <span>Â© 2026 CampusConnect. Built for campus life.</span>
            <span>Made with <span className="placements-heart">â™¥</span> for students.</span>
          </footer>
        </div>
      </main>

      {selectedJob && (
        <div
          className="placement-modal-backdrop"
          onClick={() => setSelectedJob(null)}
        >
          <div
            className="placement-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="placement-modal-title"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              className="placement-modal-close"
              onClick={() => setSelectedJob(null)}
              aria-label="Close job details"
            >
              <X size={20} />
            </button>

            <div className="placement-modal-company">
              <div className={`placement-company-logo ${selectedJob.logoClass}`}>
                {selectedJob.initials}
              </div>
              <div>
                <strong>{selectedJob.company}</strong>
                <span>{selectedJob.location}</span>
              </div>
            </div>

            <h2 id="placement-modal-title">{selectedJob.role}</h2>
            <div className="placement-modal-tags">
              <span>{selectedJob.type}</span>
              <span>{selectedJob.mode}</span>
              <span>{selectedJob.tag}</span>
            </div>

            <h3>About this opportunity</h3>
            <p>{selectedJob.description}</p>
            <p>{selectedJob.about}</p>

            <h3>Skills we're looking for</h3>
            <div className="placement-skills">
              {selectedJob.skills.map((skill) => (
                <span key={skill}>{skill}</span>
              ))}
            </div>

            <div className="placement-modal-info">
              <div>
                <GraduationCap size={18} />
                <span>
                  <strong>{selectedJob.cgpa.toFixed(1)}+ CGPA</strong>
                  <small>Minimum requirement</small>
                </span>
              </div>
              <div>
                <IndianRupee size={18} />
                <span>
                  <strong>{selectedJob.package}</strong>
                  <small>Listed package</small>
                </span>
              </div>
              <div>
                <Clock3 size={18} />
                <span>
                  <strong>{selectedJob.deadline}</strong>
                  <small>Application deadline</small>
                </span>
              </div>
              <div>
                <Building2 size={18} />
                <span>
                  <strong>{selectedJob.mode}</strong>
                  <small>Work arrangement</small>
                </span>
              </div>
            </div>

            <div className="placement-modal-note">
              Your saved profile CGPA is {studentCgpa.toFixed(1)}.
              This opportunity requires {selectedJob.cgpa.toFixed(1)} or above.
            </div>

            <button
              className="placement-apply-button placement-modal-apply"
              onClick={() => openApplicationForm(selectedJob)}
              disabled={
                studentCgpa < selectedJob.cgpa ||
                applications.includes(selectedJob.id)
              }
            >
              {applications.includes(selectedJob.id)
                ? "Already applied"
                : studentCgpa < selectedJob.cgpa
                  ? "CGPA requirement not met"
                  : "Continue to application"}
              <ArrowUpRight size={17} />
            </button>
          </div>
        </div>
      )}

      {applicationJob && (
        <div
          className="placement-modal-backdrop"
          onClick={() => setApplicationJob(null)}
        >
          <div
            className="placement-modal placement-application-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="application-form-title"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              className="placement-modal-close"
              onClick={() => setApplicationJob(null)}
              aria-label="Close application form"
            >
              <X size={20} />
            </button>

            <div className="placements-eyebrow">
              <Sparkles size={14} /> APPLICATION FORM
            </div>

            <h2 id="application-form-title">Apply for {applicationJob.role}</h2>
            <p className="application-company-subtitle">
              {applicationJob.company} Â· {applicationJob.location}
            </p>

            <form onSubmit={handleApplicationSubmit}>
              <div className="application-form-section">
                <h3><UserRound size={17} /> Student information</h3>
                <p>Your profile details will be saved for future applications.</p>

                <div className="application-form-grid">
                  <label>
                    Full name
                    <input
                      value={profile.studentName}
                      onChange={(event) =>
                        updateProfile("studentName", event.target.value)
                      }
                      placeholder="Enter your full name"
                      required
                    />
                  </label>

                  <label>
                    Student ID
                    <input
                      value={profile.studentId}
                      onChange={(event) =>
                        updateProfile("studentId", event.target.value)
                      }
                      placeholder="Enter your student ID"
                      required
                    />
                  </label>

                  <label>
                    Email address
                    <input
                      type="email"
                      value={profile.email}
                      onChange={(event) =>
                        updateProfile("email", event.target.value)
                      }
                      placeholder="you@example.com"
                      required
                    />
                  </label>

                  <label>
                    Course / Branch
                    <input
                      value={profile.course}
                      onChange={(event) =>
                        updateProfile("course", event.target.value)
                      }
                      placeholder="e.g. B.Tech CSE"
                      required
                    />
                  </label>

                  <label className="application-cgpa-field">
                    Current CGPA (out of 10)
                    <input
                      type="number"
                      min="0"
                      max="10"
                      step="0.01"
                      value={profile.cgpa}
                      onChange={(event) =>
                        updateProfile("cgpa", event.target.value)
                      }
                      required
                    />
                  </label>
                </div>
              </div>

              <div className="application-eligibility">
                <div>
                  <GraduationCap size={20} />
                  <span>
                    <strong>Eligibility check</strong>
                    <small>
                      Your CGPA: {studentCgpa.toFixed(2)} Â· Required: {applicationJob.cgpa.toFixed(1)}
                    </small>
                  </span>
                </div>

                {studentCgpa >= applicationJob.cgpa ? (
                  <span className="application-eligible-label">
                    <CheckCircle2 size={16} /> Eligible
                  </span>
                ) : (
                  <span className="application-not-eligible-label">
                    <AlertCircle size={16} /> Not eligible
                  </span>
                )}
              </div>

              <div className="application-form-section">
                <h3><FileText size={17} /> Resume / CV</h3>
                <p>Upload your latest resume in PDF format. Maximum size: 1 MB.</p>

                <label className="application-resume-upload">
                  <input
                    type="file"
                    accept="application/pdf,.pdf"
                    onChange={handleResumeChange}
                  />
                  <Upload size={25} />
                  <strong>
                    {resume ? "Resume selected" : "Click to upload your resume"}
                  </strong>
                  <span>
                    {resume
                      ? `${resume.name} Â· ${(resume.size / 1024).toFixed(0)} KB`
                      : "PDF files only Â· Maximum 1 MB"}
                  </span>
                </label>

                {resumeError && (
                  <p className="application-resume-error">
                    <AlertCircle size={15} /> {resumeError}
                  </p>
                )}
              </div>

              <div className="application-form-disclaimer">
                <CheckCircle2 size={16} />
                Your details and resume will be attached to this application for administrator review.
              </div>

              <div className="application-form-actions">
                <button
                  type="button"
                  className="application-cancel-button"
                  onClick={() => setApplicationJob(null)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="placement-apply-button"
                  disabled={submitting || studentCgpa < applicationJob.cgpa}
                >
                  {submitting ? "Submitting..." : "Submit application"}
                  <ArrowUpRight size={17} />
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {notice && (
        <div className="placements-toast" role="status">
          <CheckCircle2 size={19} />
          <span>{notice}</span>
          <button onClick={closeNotice} aria-label="Dismiss notification">
            <X size={17} />
          </button>
        </div>
      )}
    </div>
  );
}

export default Placements;




