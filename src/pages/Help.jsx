
import { useMemo, useState } from "react";
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  CalendarDays,
  BriefcaseBusiness,
  GraduationCap,
  ClipboardList,
  Ticket,
  UserRound,
  LifeBuoy,
  Search,
  Plus,
  MessageCircle,
  Clock3,
  CheckCircle2,
  ChevronDown,
  Send,
  Mail,
  Phone,
  BookOpen,
  FileText,
  ArrowRight,
  Menu,
  X,
} from "lucide-react";
import "./Help.css";
import { useStudentProfile } from "../hooks/useStudentProfile";

const navigation = [
  { label: "Overview", path: "/", icon: LayoutDashboard },
  { label: "Events", path: "/events", icon: CalendarDays },
  { label: "Placements", path: "/placements", icon: BriefcaseBusiness },
  { label: "My Applications", path: "/applications", icon: ClipboardList },
  { label: "Placement Prep", path: "/placement-prep", icon: GraduationCap },
  { label: "My Passes", path: "/passes", icon: Ticket },
  { label: "My Profile", path: "/profile", icon: UserRound },
  { label: "Help & Support", path: "/help", icon: LifeBuoy },
];

const initialFAQs = [
  {
    category: "Events",
    question: "How do I register for a campus event?",
    answer:
      "Open the Events page, select the event you're interested in, and click Register. Once your registration is confirmed, you can find your event pass under My Passes.",
  },
  {
    category: "Events",
    question: "Where can I find my event tickets?",
    answer:
      "Your registered event tickets are available in the My Passes section. Open a pass to view its QR code and event details.",
  },
  {
    category: "Placements",
    question: "How can I apply for a placement opportunity?",
    answer:
      "Visit the Placements page, review the role requirements and eligibility criteria, and use the Apply Now option when you're eligible.",
  },
  {
    category: "Placements",
    question: "Where can I track my applications?",
    answer:
      "Open My Applications from the sidebar. You can review your submitted applications and see their current status.",
  },
  {
    category: "Profile",
    question: "How do I update my student profile?",
    answer:
      "Go to My Profile and click Edit Profile. Update your personal, academic, and social details, then click Save Changes.",
  },
  {
    category: "Profile",
    question: "How can I upload my resume?",
    answer:
      "Open My Profile and find the My Resume section. Select a PDF or Word document up to 5 MB. In this demo, the file is selected locally and is not uploaded to a server.",
  },
  {
    category: "Account",
    question: "What should I do if my account details are incorrect?",
    answer:
      "Please raise a support ticket with the incorrect information and the details that need correction. Avoid including passwords or other sensitive information.",
  },
  {
    category: "Account",
    question: "How do I contact the CampusConnect team?",
    answer:
      "You can use the ticket form on this page or contact the support team using the contact information shown below.",
  },
];

const categories = ["All Topics", "Events", "Placements", "Profile", "Account"];

function Help() {
  const { profile, initials } = useStudentProfile();
  const [mobileMenu, setMobileMenu] = useState(false);
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("All Topics");
  const [openFAQ, setOpenFAQ] = useState(0);
  const [showTicketForm, setShowTicketForm] = useState(false);
  const [tickets, setTickets] = useState([
    {
      id: "CC-1042",
      subject: "Unable to update profile details",
      category: "Profile",
      date: "18 Dec 2026",
      status: "In Review",
    },
    {
      id: "CC-1038",
      subject: "Event registration clarification",
      category: "Events",
      date: "16 Dec 2026",
      status: "Resolved",
    },
  ]);

  const [form, setForm] = useState({
    subject: "",
    category: "General",
    priority: "Normal",
    description: "",
  });

  const [notice, setNotice] = useState("");

  const filteredFAQs = useMemo(() => {
    return initialFAQs.filter((faq) => {
      const matchesCategory =
        activeCategory === "All Topics" || faq.category === activeCategory;

      const term = search.trim().toLowerCase();
      const matchesSearch =
        !term ||
        faq.question.toLowerCase().includes(term) ||
        faq.answer.toLowerCase().includes(term) ||
        faq.category.toLowerCase().includes(term);

      return matchesCategory && matchesSearch;
    });
  }, [activeCategory, search]);

  const updateForm = (field, value) => {
    setForm((previous) => ({ ...previous, [field]: value }));
  };

  const submitTicket = (event) => {
    event.preventDefault();

    if (!form.subject.trim() || !form.description.trim()) {
      setNotice("Please complete the subject and description.");
      return;
    }

    const newTicket = {
      id: `CC-${Math.floor(1000 + Math.random() * 9000)}`,
      subject: form.subject.trim(),
      category: form.category,
      date: new Date().toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }),
      status: "Open",
    };

    setTickets((previous) => [newTicket, ...previous]);
    setForm({
      subject: "",
      category: "General",
      priority: "Normal",
      description: "",
    });
    setShowTicketForm(false);
    setNotice("Your demo support ticket has been created.");
  };

  const closeNotice = () => setNotice("");

  return (
    <div className="help-layout">
      {mobileMenu && (
        <button
          className="help-sidebar-backdrop"
          aria-label="Close navigation"
          onClick={() => setMobileMenu(false)}
        />
      )}

      <aside className={`help-sidebar ${mobileMenu ? "help-sidebar-open" : ""}`}>
        <div className="help-brand">
          <div className="help-brand-icon"><GraduationCap size={23} /></div>
          <div>
            <h2>campusconnect</h2>
            <span>CAMPUS, CONNECTED.</span>
          </div>
          <button
            className="help-close-menu"
            onClick={() => setMobileMenu(false)}
            aria-label="Close menu"
          >
            <X size={20} />
          </button>
        </div>

        <div className="help-workspace-label">WORKSPACE</div>

        <nav className="help-nav">
          {navigation.map(({ label, path, icon: Icon }) => (
            <NavLink
              key={path}
              to={path}
              end={path === "/"}
              onClick={() => setMobileMenu(false)}
              className={({ isActive }) =>
                `help-nav-link ${isActive ? "active" : ""}`
              }
            >
              <Icon size={19} />
              <span>{label}</span>
              {label === "Events" && <small>4</small>}
            </NavLink>
          ))}
        </nav>

        <div className="help-sidebar-bottom">
          <div className="help-sidebar-user">
            <div className="help-avatar-small">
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
            <UserRound size={17} />
          </div>
        </div>
      </aside>

      <main className="help-main">
        <header className="help-topbar">
          <div className="help-topbar-left">
            <button
              className="help-menu-button"
              onClick={() => setMobileMenu(true)}
              aria-label="Open navigation"
            >
              <Menu size={22} />
            </button>
            <div className="help-breadcrumb">
              Workspace <span>/</span> <strong>Help & Support</strong>
            </div>
          </div>

          <div className="help-topbar-actions">
            <div className="help-top-avatar">
  {profile.avatar ? (
    <img src={profile.avatar} alt={profile.name} />
  ) : (
    initials
  )}
</div>
          </div>
        </header>

        <div className="help-content">
          <section className="help-heading">
            <div>
              <div className="help-eyebrow">
                <LifeBuoy size={15} /> WE'RE HERE TO HELP
              </div>
              <h1>Help & Support<span>.</span></h1>
              <p>Find answers, get guidance, and let us help you out.</p>
            </div>

            <button
              className="help-create-button"
              onClick={() => setShowTicketForm(true)}
            >
              <Plus size={17} /> Raise a Ticket
            </button>
          </section>

          {notice && (
            <div className="help-notice">
              <CheckCircle2 size={17} />
              <span>{notice}</span>
              <button onClick={closeNotice} aria-label="Dismiss notification">
                <X size={16} />
              </button>
            </div>
          )}

          <section className="help-hero">
            <div className="help-hero-content">
              <span className="help-hero-label">CAMPUSCONNECT SUPPORT CENTER</span>
              <h2>How can we help<br />you today?</h2>
              <p>Search our help articles or browse topics to find the answers you need.</p>

              <div className="help-hero-search">
                <Search size={19} />
                <input
                  value={search}
                  onChange={(event) => {
                    setSearch(event.target.value);
                    setOpenFAQ(-1);
                  }}
                  placeholder="Search for answers, topics, or keywords..."
                  aria-label="Search help articles"
                />
                <span>SEARCH</span>
              </div>
            </div>
            <div className="help-hero-art">
              <div className="help-art-circle">
                <LifeBuoy size={74} strokeWidth={1.3} />
              </div>
              <div className="help-art-bubble bubble-one"><MessageCircle size={21} /></div>
              <div className="help-art-bubble bubble-two"><CheckCircle2 size={20} /></div>
              <div className="help-art-spark">âœ¦</div>
            </div>
          </section>

          <section className="help-category-section">
            <div className="help-section-heading">
              <div>
                <span className="help-section-kicker">BROWSE KNOWLEDGE BASE</span>
                <h2>Explore help topics</h2>
              </div>
              <span className="help-result-count">{filteredFAQs.length} articles</span>
            </div>

            <div className="help-category-list">
              {categories.map((category) => (
                <button
                  key={category}
                  className={activeCategory === category ? "selected" : ""}
                  onClick={() => {
                    setActiveCategory(category);
                    setOpenFAQ(-1);
                  }}
                >
                  {category}
                </button>
              ))}
            </div>

            <div className="help-faq-list">
              {filteredFAQs.length > 0 ? (
                filteredFAQs.map((faq, index) => {
                  const isOpen = openFAQ === index;

                  return (
                    <article className={`help-faq-item ${isOpen ? "faq-open" : ""}`} key={faq.question}>
                      <button
                        className="help-faq-question"
                        onClick={() => setOpenFAQ(isOpen ? -1 : index)}
                        aria-expanded={isOpen}
                      >
                        <span>
                          <span className="help-faq-icon"><BookOpen size={17} /></span>
                          <span className="help-faq-text">
                            <strong>{faq.question}</strong>
                            <small>{faq.category}</small>
                          </span>
                        </span>
                        <ChevronDown size={19} />
                      </button>
                      {isOpen && <p className="help-faq-answer">{faq.answer}</p>}
                    </article>
                  );
                })
              ) : (
                <div className="help-empty-state">
                  <Search size={28} />
                  <h3>No matching articles found</h3>
                  <p>Try another search or choose a different topic.</p>
                  <button onClick={() => {
                    setSearch("");
                    setActiveCategory("All Topics");
                  }}>
                    Clear filters
                  </button>
                </div>
              )}
            </div>
          </section>

          <section className="help-ticket-section">
            <div className="help-section-heading">
              <div>
                <span className="help-section-kicker">YOUR SUPPORT REQUESTS</span>
                <h2>My support tickets</h2>
              </div>
              <button
                className="help-text-button"
                onClick={() => setShowTicketForm(true)}
              >
                <Plus size={16} /> New ticket
              </button>
            </div>

            <div className="help-ticket-list">
              {tickets.map((ticket) => (
                <div className="help-ticket-row" key={ticket.id}>
                  <div className="help-ticket-icon"><FileText size={19} /></div>
                  <div className="help-ticket-info">
                    <strong>{ticket.subject}</strong>
                    <span>{ticket.id} Â· {ticket.category} Â· {ticket.date}</span>
                  </div>
                  <span className={`help-status ${ticket.status.toLowerCase().replace(" ", "-")}`}>
                    {ticket.status}
                  </span>
                  <ArrowRight size={17} className="help-ticket-arrow" />
                </div>
              ))}
            </div>
            <p className="help-demo-note">
              These are demo tickets. Their status is not connected to a support team.
            </p>
          </section>

          <section className="help-contact-section">
            <div className="help-contact-copy">
              <span className="help-section-kicker">STILL NEED A HAND?</span>
              <h2>We're just a message away.</h2>
              <p>Can't find what you're looking for? Reach out to the CampusConnect support team.</p>
            </div>

            <div className="help-contact-cards">
              <a href="mailto:support@campusconnect.example" className="help-contact-card">
                <div className="help-contact-icon"><Mail size={20} /></div>
                <div>
                  <strong>Email Support</strong>
                  <span>support@campusconnect.example</span>
                </div>
                <ArrowRight size={17} />
              </a>
              <div className="help-contact-card">
                <div className="help-contact-icon phone"><Phone size={20} /></div>
                <div>
                  <strong>Support Hours</strong>
                  <span>Monday â€“ Friday Â· 9 AM â€“ 5 PM</span>
                </div>
                <Clock3 size={17} />
              </div>
            </div>
          </section>

          <footer className="help-footer">
            <span>Â© 2026 CampusConnect. Built for campus life.</span>
            <span>Made with <span className="help-heart">â™¥</span> for students.</span>
          </footer>
        </div>
      </main>

      {showTicketForm && (
        <div className="help-modal-backdrop" onClick={() => setShowTicketForm(false)}>
          <section
            className="help-ticket-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="help-modal-title"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="help-modal-heading">
              <div>
                <span className="help-section-kicker">CAMPUSCONNECT SUPPORT</span>
                <h2 id="help-modal-title">Raise a support ticket</h2>
                <p>Tell us what's going on and we'll help you find a solution.</p>
              </div>
              <button onClick={() => setShowTicketForm(false)} aria-label="Close form">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={submitTicket}>
              <label className="help-form-field">
                Subject
                <input
                  value={form.subject}
                  onChange={(event) => updateForm("subject", event.target.value)}
                  placeholder="Briefly describe your issue"
                  maxLength={100}
                  required
                />
              </label>

              <div className="help-form-grid">
                <label className="help-form-field">
                  Category
                  <select
                    value={form.category}
                    onChange={(event) => updateForm("category", event.target.value)}
                  >
                    <option>General</option>
                    <option>Events</option>
                    <option>Placements</option>
                    <option>Profile</option>
                    <option>Account</option>
                    <option>Technical Issue</option>
                  </select>
                </label>

                <label className="help-form-field">
                  Priority
                  <select
                    value={form.priority}
                    onChange={(event) => updateForm("priority", event.target.value)}
                  >
                    <option>Low</option>
                    <option>Normal</option>
                    <option>High</option>
                  </select>
                </label>
              </div>

              <label className="help-form-field">
                Describe your issue
                <textarea
                  value={form.description}
                  onChange={(event) => updateForm("description", event.target.value)}
                  placeholder="Include details that will help us understand the issue..."
                  rows="5"
                  maxLength={1000}
                  required
                />
              </label>

              <div className="help-form-note">
                Please don't include passwords or sensitive personal information.
              </div>

              <div className="help-modal-actions">
                <button
                  type="button"
                  className="help-cancel-button"
                  onClick={() => setShowTicketForm(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="help-submit-button">
                  <Send size={16} /> Submit Ticket
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}

export default Help;



