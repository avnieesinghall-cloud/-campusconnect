
import { useRef, useState } from "react";
import { NavLink } from "react-router-dom";
import { QRCodeCanvas } from "qrcode.react";
import {
  LayoutDashboard,
  CalendarDays,
  BriefcaseBusiness,
  ClipboardList,
  Ticket,
  LifeBuoy,
  Bell,
  Menu,
  X,
  ChevronRight,
  Download,
  Printer,
  MapPin,
  Calendar,
  Clock,
  CheckCircle2,
  TicketCheck,
  ShieldCheck,
  Sparkles,
  ArrowUpRight,
  MoreHorizontal,
  GraduationCap,
} from "lucide-react";
import "./Passes.css";
import { useStudentProfile } from "../hooks/useStudentProfile";

const initialPasses = [
  {
    id: "CC-EVT-2026-001",
    event: "HackTheFuture 2026",
    category: "HACKATHON",
    date: "20 December 2026",
    time: "09:00 AM",
    venue: "Innovation Lab",
    organizer: "Coding Club",
    status: "Confirmed",
    color: "blue",
    icon: "H",
  },
  {
    id: "CC-EVT-2026-002",
    event: "TechVerse 3.0",
    category: "TECH FEST",
    date: "23 December 2026",
    time: "10:30 AM",
    venue: "Main Auditorium",
    organizer: "Tech Society",
    status: "Confirmed",
    color: "purple",
    icon: "T",
  },
  {
    id: "CC-EVT-2026-003",
    event: "Design Thinking Workshop",
    category: "WORKSHOP",
    date: "26 December 2026",
    time: "11:00 AM",
    venue: "Seminar Hall",
    organizer: "Design Club",
    status: "Confirmed",
    color: "orange",
    icon: "D",
  },
];

function Passes() {
  const { profile, initials } = useStudentProfile();
  const [passes] = useState(initialPasses);
  const [selectedPass, setSelectedPass] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const downloadPass = (pass) => {
    const canvas = document.getElementById(`qr-${pass.id}`);

    if (!canvas) return;

    const link = document.createElement("a");
    link.download = `${pass.event.replaceAll(" ", "-")}-QR.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  const printPass = () => {
    window.print();
  };

  const confirmedCount = passes.filter(
    (pass) => pass.status === "Confirmed"
  ).length;

  return (
    <div className="passes-layout">
      {sidebarOpen && (
        <div
          className="passes-backdrop"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside className={`passes-sidebar ${sidebarOpen ? "sidebar-open" : ""}`}>
        <div className="passes-brand">
          <div className="passes-brand-icon"><GraduationCap size={23} /></div>

          <div>
            <h2>campusconnect</h2>
            <span>CAMPUS, CONNECTED.</span>
          </div>

          <button
            className="passes-mobile-close"
            onClick={() => setSidebarOpen(false)}
          >
            <X size={19} />
          </button>
        </div>

        <div className="passes-sidebar-label">WORKSPACE</div>

        <nav className="passes-nav">
          <NavLink to="/" end onClick={() => setSidebarOpen(false)}>
            <LayoutDashboard size={19} />
            <span>Overview</span>
          </NavLink>

          <NavLink to="/events" onClick={() => setSidebarOpen(false)}>
            <CalendarDays size={19} />
            <span>Events</span>
            <span className="passes-nav-count">4</span>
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

        <div className="passes-sidebar-bottom">
          <div className="passes-help">
            <div className="passes-help-icon">
              <LifeBuoy size={18} />
            </div>

            <div>
              <strong>Need a hand?</strong>
              <p>We're here to help.</p>
            </div>

            <ChevronRight size={16} />
          </div>

          <div className="passes-profile">
            <div className="passes-avatar">
  {profile.avatar ? (
    <img src={profile.avatar} alt={profile.name} />
  ) : (
    initials
  )}
</div>

            <div>
              <strong>{profile.name}</strong>
              <span>Student Â· CSE</span>
            </div>

            <MoreHorizontal size={19} />
          </div>
        </div>
      </aside>

      <main className="passes-main">
        <header className="passes-topbar">
          <div className="passes-topbar-left">
            <button
              className="passes-mobile-menu"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu size={21} />
            </button>

            <div className="passes-breadcrumb">
              <span>Workspace</span>
              <ChevronRight size={15} />
              <strong>My Passes</strong>
            </div>
          </div>

          <div className="passes-topbar-right">
            <span>DECEMBER 2026</span>

            <button className="passes-notification">
              <Bell size={19} />
              <i />
            </button>

            <div className="passes-top-avatar">
  {profile.avatar ? (
    <img src={profile.avatar} alt={profile.name} />
  ) : (
    initials
  )}
</div>
          </div>
        </header>

        <div className="passes-content">
          <section className="passes-heading">
            <div>
              <div className="passes-eyebrow">
                <span />
                YOUR CAMPUS IDENTITY
              </div>

              <h1>
                My Passes<span>.</span>
              </h1>

              <p>
                Your campus identity and event tickets, all in one place.
                Just scan and step into the experience.
              </p>
            </div>

            <div className="passes-secure-label">
              <ShieldCheck size={16} />
              DIGITAL ACCESS
            </div>
          </section>

          <section className="passes-overview">
            <div className="passes-overview-card">
              <div className="overview-icon blue">
                <TicketCheck size={21} />
              </div>
              <div>
                <strong>{confirmedCount.toString().padStart(2, "0")}</strong>
                <span>Confirmed passes</span>
              </div>
            </div>

            <div className="passes-overview-card">
              <div className="overview-icon purple">
                <Calendar size={21} />
              </div>
              <div>
                <strong>03</strong>
                <span>Upcoming events</span>
              </div>
            </div>

            <div className="passes-overview-card">
              <div className="overview-icon green">
                <CheckCircle2 size={21} />
              </div>
              <div>
                <strong>ACTIVE</strong>
                <span>Student membership</span>
              </div>
            </div>
          </section>

          <section className="student-id-section">
            <div className="passes-section-heading">
              <div>
                <span>YOUR DIGITAL ID</span>
                <h2>Campus identity card</h2>
              </div>

              <button onClick={printPass}>
                <Printer size={16} />
                Print ID
              </button>
            </div>

            <div className="student-id-card">
              <div className="id-card-left">
                <div className="id-card-top">
                  <div className="id-logo">C</div>

                  <div>
                    <strong>campusconnect</strong>
                    <span>STUDENT IDENTITY CARD</span>
                  </div>

                  <div className="id-card-year">2026</div>
                </div>

                <div className="id-card-body">
                  <div className="id-photo">
  {profile.avatar ? (
    <img src={profile.avatar} alt={profile.name} />
  ) : (
    initials
  )}
</div>

                  <div className="id-details">
                    <span className="id-label">STUDENT NAME</span>
                    <h2>{profile.name.toUpperCase()}</h2>

                    <div className="id-details-grid">
                      <div>
                        <span>STUDENT ID</span>
                        <strong>{profile.studentId}</strong>
                      </div>

                      <div>
                        <span>DEPARTMENT</span>
                        <strong>Computer Science</strong>
                      </div>

                      <div>
                        <span>PROGRAM</span>
                        <strong>B.Tech CSE</strong>
                      </div>

                      <div>
                        <span>VALIDITY</span>
                        <strong>2026 â€“ 2028</strong>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="id-card-bottom">
                  <div className="id-active">
                    <span />
                    ACTIVE STUDENT
                  </div>

                  <span>YOUR CAMPUS. YOUR COMMUNITY.</span>
                </div>
              </div>

              <div className="id-card-right">
                <div className="id-qr-label">STUDENT VERIFICATION</div>

                <div className="id-qr-container">
                  <QRCodeCanvas
                    value={`CAMPUSCONNECT|STUDENT|${profile.studentId}|${profile.name.toUpperCase().replace(/\s+/g, "-")}`}
                    size={142}
                    level="H"
                    includeMargin
                  />
                </div>

                <span>{profile.studentId}</span>
                <small>Scan for student ID details</small>
              </div>
            </div>

            <div className="id-note">
              <ShieldCheck size={17} />
              <p>
                Keep your digital ID accessible when attending campus events
                and activities.
              </p>
            </div>
          </section>

          <section className="event-passes-section">
            <div className="passes-section-heading">
              <div>
                <span>YOUR EVENT ACCESS</span>
                <h2>Registered event passes</h2>
                <p>
                  Your confirmed registrations and individual QR tickets.
                </p>
              </div>

              <span className="pass-count">
                {confirmedCount} PASSES
              </span>
            </div>

            <div className="event-pass-grid">
              {passes.map((pass) => (
                <article className="event-pass-card" key={pass.id}>
                  <div className={`event-pass-banner ${pass.color}`}>
                    <div className="event-pass-category">
                      {pass.category}
                    </div>

                    <div className="event-pass-symbol">
                      {pass.icon}
                    </div>

                    <Sparkles size={18} className="event-pass-sparkle" />
                  </div>

                  <div className="event-pass-details">
                    <div className="event-pass-title-row">
                      <div>
                        <h3>{pass.event}</h3>
                        <span>Organised by {pass.organizer}</span>
                      </div>

                      <span className="pass-confirmed">
                        <CheckCircle2 size={13} />
                        Confirmed
                      </span>
                    </div>

                    <div className="event-pass-info">
                      <div>
                        <Calendar size={15} />
                        {pass.date}
                      </div>

                      <div>
                        <Clock size={15} />
                        {pass.time}
                      </div>

                      <div>
                        <MapPin size={15} />
                        {pass.venue}
                      </div>
                    </div>

                    <div className="pass-ticket-number">
                      <span>PASS ID</span>
                      <strong>{pass.id}</strong>
                    </div>

                    <div className="event-pass-actions">
                      <button
                        className="pass-view-button"
                        onClick={() => setSelectedPass(pass)}
                      >
                        View ticket
                        <ArrowUpRight size={15} />
                      </button>

                      <button
                        className="pass-download-button"
                        title="Download QR code"
                        onClick={() => {
                          setSelectedPass(pass);
                          setTimeout(() => downloadPass(pass), 100);
                        }}
                      >
                        <Download size={16} />
                      </button>

                      <div className="hidden-qr">
                        <QRCodeCanvas
                          id={`qr-${pass.id}`}
                          value={`CAMPUSCONNECT|EVENT|${pass.id}|${pass.event}|AVNI-SINGHAL`}
                          size={200}
                          level="H"
                          includeMargin
                        />
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>

          <section className="passes-reminder">
            <div className="reminder-icon">
              <Sparkles size={21} />
            </div>

            <div>
              <h3>Ready for your next campus experience?</h3>
              <p>
                Discover more events, workshops, and experiences happening
                around your campus.
              </p>
            </div>

            <NavLink to="/events">
              Explore events
              <ArrowUpRight size={16} />
            </NavLink>
          </section>

          <footer className="passes-footer">
            <span>Â© 2026 CampusConnect. Built for campus life.</span>
            <span>
              Made with <b>â™¥</b> for students
            </span>
          </footer>
        </div>
      </main>

      {selectedPass && (
        <div
          className="pass-modal-backdrop"
          onClick={() => setSelectedPass(null)}
        >
          <div className="pass-modal" onClick={(e) => e.stopPropagation()}>
            <div className="pass-modal-header">
              <div>
                <span>YOUR EVENT TICKET</span>
                <h2>{selectedPass.event}</h2>
              </div>

              <button onClick={() => setSelectedPass(null)}>
                <X size={19} />
              </button>
            </div>

            <div className="pass-modal-status">
              <CheckCircle2 size={16} />
              REGISTRATION CONFIRMED
            </div>

            <div className="pass-modal-qr">
              <QRCodeCanvas
                value={`CAMPUSCONNECT|EVENT|${selectedPass.id}|${selectedPass.event}|AVNI-SINGHAL`}
                size={190}
                level="H"
                includeMargin
              />
            </div>

            <div className="pass-modal-info">
              <h3>{selectedPass.event}</h3>
              <p>{selectedPass.category}</p>

              <div>
                <span>PASS HOLDER</span>
                <strong>{profile.name.toUpperCase()}</strong>
              </div>

              <div>
                <span>DATE & TIME</span>
                <strong>
                  {selectedPass.date} Â· {selectedPass.time}
                </strong>
              </div>

              <div>
                <span>VENUE</span>
                <strong>{selectedPass.venue}</strong>
              </div>

              <div>
                <span>PASS ID</span>
                <strong>{selectedPass.id}</strong>
              </div>
            </div>

            <div className="pass-modal-actions">
              <button onClick={() => downloadPass(selectedPass)}>
                <Download size={16} />
                Download QR
              </button>

              <button onClick={printPass}>
                <Printer size={16} />
                Print ticket
              </button>
            </div>

            <small className="pass-modal-disclaimer">
              Demo QR ticket Â· Verification requires a connected backend.
            </small>
          </div>
        </div>
      )}
    </div>
  );
}

export default Passes;



