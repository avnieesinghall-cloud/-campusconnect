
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
  Users,
  ArrowUpRight,
  SlidersHorizontal,
  CheckCircle2,
  Sparkles,
  ChevronRight,
  CalendarCheck,
  GraduationCap,
} from "lucide-react";
import { getEvents, saveEvents } from "../components/adminData";
import "./Events.css";
import { useStudentProfile } from "../hooks/useStudentProfile";

const initialEvents = [
  {
    id: "student-1",
    title: "HackTheFuture 2026",
    category: "Hackathons",
    date: "20",
    month: "DEC",
    year: "2026",
    time: "09:00 AM",
    venue: "Innovation Lab",
    attendees: 128,
    image: "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?w=900",
    description:
      "Build, innovate, and compete with some of the brightest minds on campus.",
    organizer: "Computer Science Society",
    tag: "POPULAR",
  },
  {
    id: "student-2",
    title: "TechVerse 3.0",
    category: "Tech Fests",
    date: "23",
    month: "DEC",
    year: "2026",
    time: "10:30 AM",
    venue: "Main Auditorium",
    attendees: 246,
    image: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=900",
    description:
      "Experience a celebration of technology, creativity, and innovation.",
    organizer: "Technical Council",
    tag: "FEATURED",
  },
  {
    id: "student-3",
    title: "Design Thinking Workshop",
    category: "Workshops",
    date: "26",
    month: "DEC",
    year: "2026",
    time: "11:00 AM",
    venue: "Seminar Hall",
    attendees: 84,
    image: "https://images.unsplash.com/photo-1552664730-d307ca884978?w=900",
    description:
      "Learn how to approach real-world problems with creativity.",
    organizer: "Design & Innovation Club",
    tag: "LIMITED SEATS",
  },
  {
    id: "student-4",
    title: "AI & Future Summit",
    category: "Tech Fests",
    date: "28",
    month: "DEC",
    year: "2026",
    time: "10:00 AM",
    venue: "Conference Centre",
    attendees: 172,
    image: "https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=900",
    description:
      "Explore the future of artificial intelligence through talks and demonstrations.",
    organizer: "AI & Robotics Society",
    tag: "NEW",
  },
  {
    id: "student-5",
    title: "CodeSprint Challenge",
    category: "Hackathons",
    date: "30",
    month: "DEC",
    year: "2026",
    time: "09:30 AM",
    venue: "Computer Lab 2",
    attendees: 96,
    image: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=900",
    description:
      "Put your programming skills to the test in a fast-paced coding challenge.",
    organizer: "Coding Club",
    tag: "COMPETITION",
  },
  {
    id: "student-6",
    title: "Resume Building Masterclass",
    category: "Workshops",
    date: "02",
    month: "JAN",
    year: "2027",
    time: "12:00 PM",
    venue: "Placement Cell",
    attendees: 65,
    image: "https://images.unsplash.com/photo-1521737711867-e3b97375f902?w=900",
    description:
      "Learn how to create a strong internship-ready resume.",
    organizer: "Career Development Cell",
    tag: "CAREER",
  },
];

const STORAGE_KEY = "ccStudentEventRegistrations";

const categoryImages = {
  Technology:
    "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?w=900",
  Cultural:
    "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=900",
  Workshop:
    "https://images.unsplash.com/photo-1552664730-d307ca884978?w=900",
  Hackathons:
    "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=900",
  "Tech Fests":
    "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=900",
  Workshops:
    "https://images.unsplash.com/photo-1552664730-d307ca884978?w=900",
};

const readRegistrations = () => {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
};

const formatAdminEvent = (event) => {
  const dateObject = new Date(`${event.date}T00:00:00`);
  const validDate = !Number.isNaN(dateObject.getTime());

  return {
    ...event,
    id: `admin-${event.id}`,
    adminId: event.id,
    isAdminEvent: true,
    date: validDate
      ? String(dateObject.getDate()).padStart(2, "0")
      : "--",
    month: validDate
      ? dateObject.toLocaleString("en-US", { month: "short" }).toUpperCase()
      : "",
    year: validDate ? String(dateObject.getFullYear()) : "",
    attendees: Number(event.registrations) || 0,
    capacity: Number(event.capacity) || 0,
    image:
      categoryImages[event.category] ||
      "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?w=900",
    description:
      event.description ||
      `Join us for ${event.title} at ${event.venue}. Be part of an exciting campus experience!`,
    organizer: event.organizer || "CampusConnect Administration",
    tag: event.status === "Upcoming" ? "CAMPUS EVENT" : event.status?.toUpperCase() || "EVENT",
  };
};

export const loadAllEvents = () => {
  let adminEvents = [];

  try {
    adminEvents = getEvents().map(formatAdminEvent);
  } catch (error) {
    console.error("Could not load admin events:", error);
  }

  const combined = [...initialEvents, ...adminEvents];

  return combined.filter((event) => {
    if (!event.isAdminEvent) return true;
    return event.status !== "Cancelled";
  });
};

function Events() {
  const { profile, initials } = useStudentProfile();
  const [events, setEvents] = useState(loadAllEvents);
  const [registered, setRegistered] = useState(readRegistrations);
  const [activeCategory, setActiveCategory] = useState("All Events");
  const [search, setSearch] = useState("");
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [showRegisteredOnly, setShowRegisteredOnly] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notice, setNotice] = useState("");

  // Reload admin events when this page opens or admin data changes.
  useEffect(() => {
    const refreshEvents = () => {
      setEvents(loadAllEvents());
    };

    refreshEvents();

    window.addEventListener("storage", refreshEvents);
    window.addEventListener("ccAdminEventsUpdated", refreshEvents);

    return () => {
      window.removeEventListener("storage", refreshEvents);
      window.removeEventListener("ccAdminEventsUpdated", refreshEvents);
    };
  }, []);

  // Build categories dynamically, including admin-created categories.
  const categories = useMemo(() => {
    const uniqueCategories = [
      ...new Set(events.map((event) => event.category).filter(Boolean)),
    ];

    return ["All Events", ...uniqueCategories];
  }, [events]);

  const filteredEvents = useMemo(() => {
    return events.filter((event) => {
      const matchesCategory =
        activeCategory === "All Events" ||
        event.category === activeCategory;

      const searchText = search.toLowerCase().trim();

      const matchesSearch =
        event.title.toLowerCase().includes(searchText) ||
        event.venue.toLowerCase().includes(searchText) ||
        event.organizer.toLowerCase().includes(searchText);

      const matchesRegistered =
        !showRegisteredOnly || registered.includes(event.id);

      return (
        matchesCategory &&
        matchesSearch &&
        matchesRegistered
      );
    });
  }, [events, activeCategory, search, showRegisteredOnly, registered]);

  const handleRegister = (event) => {
    const alreadyRegistered = registered.includes(event.id);

    if (!alreadyRegistered && event.isAdminEvent) {
      const currentAdminEvents = getEvents();
      const originalEvent = currentAdminEvents.find(
        (item) => String(item.id) === String(event.adminId)
      );

      if (!originalEvent) {
        setNotice("This event is no longer available.");
        return;
      }

      if (
        originalEvent.capacity > 0 &&
        originalEvent.registrations >= originalEvent.capacity
      ) {
        setNotice("Sorry, this event is fully booked.");
        return;
      }
    }

    let updatedRegistrations;

    if (alreadyRegistered) {
      updatedRegistrations = registered.filter(
        (id) => id !== event.id
      );
    } else {
      updatedRegistrations = [...registered, event.id];
    }

    setRegistered(updatedRegistrations);
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(updatedRegistrations)
    );

    // Update the admin registration count for admin-managed events.
    if (event.isAdminEvent) {
      const currentAdminEvents = getEvents();

      const updatedAdminEvents = currentAdminEvents.map((item) => {
        if (String(item.id) !== String(event.adminId)) {
          return item;
        }

        return {
          ...item,
          registrations: Math.max(
            0,
            (Number(item.registrations) || 0) +
              (alreadyRegistered ? -1 : 1)
          ),
        };
      });

      saveEvents(updatedAdminEvents);
      setEvents(loadAllEvents());
    }

    setNotice(
      alreadyRegistered
        ? `You have cancelled your registration for ${event.title}.`
        : `You're registered for ${event.title}!`
    );

    setSelectedEvent(null);
  };

  const closeNotice = () => setNotice("");

  return (
    <div className="events-app">
      {sidebarOpen && (
        <button
          className="events-backdrop"
          aria-label="Close navigation"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside className={`events-sidebar ${sidebarOpen ? "open" : ""}`}>
        <div className="events-brand">
          <div className="events-brand-icon">
            <GraduationCap size={23} />
          </div>
          <div>
            <h2>campusconnect</h2>
            <span>CAMPUS, CONNECTED.</span>
          </div>
          <button
            className="events-mobile-close"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close menu"
          >
            <X size={20} />
          </button>
        </div>

        <div className="events-workspace-label">WORKSPACE</div>

        <nav className="events-nav">
          <NavLink to="/" end onClick={() => setSidebarOpen(false)}>
            <LayoutDashboard size={19} />
            <span>Overview</span>
          </NavLink>

          <NavLink to="/events" onClick={() => setSidebarOpen(false)}>
            <CalendarDays size={19} />
            <span>Events</span>
            <span className="events-nav-count">{events.length}</span>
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

        <div className="events-sidebar-bottom">
          <div className="events-help-card">
            <div className="events-help-icon">
              <LifeBuoy size={19} />
            </div>
            <strong>Need a hand?</strong>
            <p>We're here to help you navigate campus life.</p>
            <button onClick={() => setNotice("Support section coming soon!")}>
              Get support <ArrowUpRight size={14} />
            </button>
          </div>

          <div className="events-profile">
            <div className="events-avatar">
  {profile.avatar ? (
    <img src={profile.avatar} alt={profile.name} />
  ) : (
    initials
  )}
</div>
            <div className="events-profile-info">
              <strong>{profile.name}</strong>
              <span>Student Â· {profile.course}</span>
            </div>
            <span className="events-profile-dot" />
          </div>
        </div>
      </aside>

      <main className="events-main">
        <header className="events-topbar">
          <div className="events-topbar-left">
            <button
              className="events-menu-button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation"
            >
              <Menu size={21} />
            </button>
            <span>Workspace</span>
            <ChevronRight size={15} />
            <strong>Events</strong>
          </div>

          <div className="events-topbar-right">
            <div className="events-topbar-date">
              <CalendarDays size={16} />
              <span>December 2026</span>
            </div>
            <button
              className="events-notification"
              aria-label="Notifications"
              onClick={() => setNotice("You're all caught up on notifications!")}
            >
              <Bell size={19} />
              <i />
            </button>
            <div className="events-top-avatar">
  {profile.avatar ? (
    <img src={profile.avatar} alt={profile.name} />
  ) : (
    initials
  )}
</div>
          </div>
        </header>

        <div className="events-content">
          <section className="events-heading">
            <div>
              <div className="events-eyebrow">
                <Sparkles size={14} /> CAMPUS HAPPENINGS
              </div>
              <h1>Discover <span>what's happening.</span></h1>
              <p>
                Find your next opportunity to learn, connect, and make
                unforgettable campus memories.
              </p>
            </div>
            <div className="events-heading-art">
              <div className="events-art-circle">
                <CalendarCheck size={37} />
              </div>
              <span>Make it happen âœ¦</span>
            </div>
          </section>

          <section className="events-feature">
            <img
              src="https://images.unsplash.com/photo-1504384308090-c894fdcc538d?w=1200"
              alt="Students collaborating at a technology event"
            />
            <div className="events-feature-overlay" />
            <div className="events-feature-content">
              <span className="events-feature-tag">
                <Sparkles size={13} /> DON'T MISS OUT
              </span>
              <h2>Your next big moment<br />starts on campus.</h2>
              <p>
                From hackathons to workshops, find experiences that
                help you grow beyond the classroom.
              </p>
              <button
                onClick={() => {
                  setActiveCategory("All Events");
                  document
                    .getElementById("events-list")
                    ?.scrollIntoView({ behavior: "smooth" });
                }}
              >
                Explore events <ArrowUpRight size={16} />
              </button>
            </div>
            <div className="events-feature-decoration">âœ¦</div>
          </section>

          <section className="events-summary">
            <div className="events-summary-item">
              <div className="events-summary-icon blue">
                <CalendarDays size={20} />
              </div>
              <div>
                <strong>{events.length}</strong>
                <span>Upcoming events</span>
              </div>
            </div>

            <div className="events-summary-item">
              <div className="events-summary-icon purple">
                <Ticket size={20} />
              </div>
              <div>
                <strong>{registered.length.toString().padStart(2, "0")}</strong>
                <span>My registrations</span>
              </div>
            </div>

            <div className="events-summary-item">
              <div className="events-summary-icon orange">
                <Users size={20} />
              </div>
              <div>
                <strong>
                  {events.reduce(
                    (total, event) => total + event.attendees,
                    0
                  )}
                </strong>
                <span>Campus participants</span>
              </div>
            </div>
          </section>

          <section className="events-list-section" id="events-list">
            <div className="events-section-heading">
              <div>
                <span className="events-section-kicker">FIND YOUR THING</span>
                <h2>Explore campus events</h2>
                <p>There's always something exciting around the corner.</p>
              </div>
              <button
                className={`events-registered-toggle ${
                  showRegisteredOnly ? "active" : ""
                }`}
                onClick={() => setShowRegisteredOnly((value) => !value)}
              >
                <Ticket size={16} />
                My registrations
              </button>
            </div>

            <div className="events-toolbar">
              <div className="events-search">
                <Search size={19} />
                <input
                  type="text"
                  placeholder="Search events, venues, societies..."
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
              <div className="events-filter-label">
                <SlidersHorizontal size={16} />
                <span>Filter by</span>
              </div>
            </div>

            <div className="events-categories">
              {categories.map((category) => (
                <button
                  key={category}
                  className={activeCategory === category ? "active" : ""}
                  onClick={() => setActiveCategory(category)}
                >
                  {category}
                </button>
              ))}
            </div>

            <div className="events-results-row">
              <span>
                Showing <strong>{filteredEvents.length}</strong> events
              </span>
              <span>Sorted by upcoming</span>
            </div>

            {filteredEvents.length > 0 ? (
              <div className="events-grid">
                {filteredEvents.map((event) => {
                  const isRegistered = registered.includes(event.id);

                  return (
                    <article className="event-card" key={event.id}>
                      <div className="event-card-image">
                        <img src={event.image} alt={event.title} />
                        <span className="event-card-tag">{event.tag}</span>
                        <div className="event-date-badge">
                          <strong>{event.date}</strong>
                          <span>{event.month}</span>
                        </div>
                      </div>

                      <div className="event-card-content">
                        <span className="event-category">
                          {event.category}
                        </span>
                        <h3>{event.title}</h3>

                        <div className="event-card-meta">
                          <span>
                            <Clock3 size={15} /> {event.time}
                          </span>
                          <span>
                            <MapPin size={15} /> {event.venue}
                          </span>
                        </div>

                        <div className="event-card-footer">
                          <div className="event-attendees">
                            <Users size={16} />
                            <span>{event.attendees} attending</span>
                          </div>
                          <button
                            className="event-details-button"
                            onClick={() => setSelectedEvent(event)}
                            aria-label={`View details for ${event.title}`}
                          >
                            <ArrowUpRight size={19} />
                          </button>
                        </div>

                        <button
                          className={`event-register-button ${
                            isRegistered ? "registered" : ""
                          }`}
                          onClick={() => handleRegister(event)}
                        >
                          {isRegistered ? (
                            <>
                              <CheckCircle2 size={16} />
                              Registered
                            </>
                          ) : (
                            <>
                              Register now <ArrowUpRight size={16} />
                            </>
                          )}
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            ) : (
              <div className="events-empty">
                <div><Search size={27} /></div>
                <h3>No events found</h3>
                <p>Try another search or select a different category.</p>
                <button
                  onClick={() => {
                    setSearch("");
                    setActiveCategory("All Events");
                    setShowRegisteredOnly(false);
                  }}
                >
                  Clear filters
                </button>
              </div>
            )}
          </section>

          <footer className="events-footer">
            <span>Â© 2026 CampusConnect. Built for campus life.</span>
            <span>
              Made with <span className="events-heart">â™¥</span> for students.
            </span>
          </footer>
        </div>
      </main>

      {selectedEvent && (
        <div
          className="event-modal-backdrop"
          onClick={() => setSelectedEvent(null)}
        >
          <div
            className="event-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="event-modal-title"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              className="event-modal-close"
              onClick={() => setSelectedEvent(null)}
              aria-label="Close event details"
            >
              <X size={20} />
            </button>

            <img
              className="event-modal-image"
              src={selectedEvent.image}
              alt={selectedEvent.title}
            />

            <div className="event-modal-content">
              <span className="event-category">{selectedEvent.category}</span>
              <h2 id="event-modal-title">{selectedEvent.title}</h2>
              <p>{selectedEvent.description}</p>

              <div className="event-modal-info">
                <div>
                  <CalendarDays size={18} />
                  <span>
                    <strong>
                      {selectedEvent.date} {selectedEvent.month} {selectedEvent.year}
                    </strong>
                    <small>Event date</small>
                  </span>
                </div>

                <div>
                  <Clock3 size={18} />
                  <span>
                    <strong>{selectedEvent.time}</strong>
                    <small>Starting time</small>
                  </span>
                </div>

                <div>
                  <MapPin size={18} />
                  <span>
                    <strong>{selectedEvent.venue}</strong>
                    <small>Venue</small>
                  </span>
                </div>

                <div>
                  <Users size={18} />
                  <span>
                    <strong>{selectedEvent.attendees} participants</strong>
                    <small>Currently attending</small>
                  </span>
                </div>
              </div>

              <div className="event-modal-organizer">
                Organized by <strong>{selectedEvent.organizer}</strong>
              </div>

              <button
                className={`event-register-button modal-register ${
                  registered.includes(selectedEvent.id) ? "registered" : ""
                }`}
                onClick={() => handleRegister(selectedEvent)}
              >
                {registered.includes(selectedEvent.id)
                  ? "Cancel registration"
                  : "Register for this event"}
                <ArrowUpRight size={17} />
              </button>
            </div>
          </div>
        </div>
      )}

      {notice && (
        <div className="events-toast" role="status">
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

export default Events;





