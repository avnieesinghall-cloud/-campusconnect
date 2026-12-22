import { useEffect, useMemo, useState } from "react";
import { NavLink } from "react-router-dom";
import {
  ArrowUpRight,
  BookOpen,
  Brain,
  BriefcaseBusiness,
  CalendarDays,
  CheckCircle2,
  Circle,
  Clock3,
  Code2,
  GraduationCap,
  PlayCircle,
  Target,
  Trophy,
  Video,
  ClipboardCheck,
  Sparkles,
} from "lucide-react";
import "./PlacementPrep.css";
import PrepTools from "./PrepTools";
import MockInterview from "../components/MockInterview";

const APPLICATIONS_KEY = "ccPlacementApplications";
const TASKS_KEY = "ccPlacementPrepChecklist";

const DEFAULT_TASKS = [
  { id: 1, category: "Aptitude", title: "Practice quantitative aptitude", done: false },
  { id: 2, category: "Aptitude", title: "Revise logical reasoning", done: false },
  { id: 3, category: "Technical", title: "Revise OOPS concepts", done: false },
  { id: 4, category: "Technical", title: "Practice arrays and strings", done: false },
  { id: 5, category: "Technical", title: "Revise DBMS and SQL queries", done: false },
  { id: 6, category: "Technical", title: "Practice coding questions", done: false },
  { id: 7, category: "HR", title: "Prepare your self-introduction", done: false },
  { id: 8, category: "HR", title: "Prepare project explanations", done: false },
  { id: 9, category: "HR", title: "Practice common HR questions", done: false },
];

const RESOURCES = [
  {
    title: "Data Structures & Algorithms",
    description: "Practice coding patterns, arrays, strings and problem solving.",
    category: "Technical",
    icon: Code2,
    link: "https://www.geeksforgeeks.org/data-structures/",
  },
  {
    title: "Core Computer Science",
    description: "Strengthen OOPS, DBMS, operating systems and networking.",
    category: "Technical",
    icon: Brain,
    link: "https://www.geeksforgeeks.org/computer-science-subjects/",
  },
  {
    title: "Aptitude Preparation",
    description: "Improve quantitative aptitude and logical reasoning.",
    category: "Aptitude",
    icon: Target,
    link: "https://www.indiabix.com/",
  },
  {
    title: "HR Interview Questions",
    description: "Prepare confident answers for common interview questions.",
    category: "HR",
    icon: BriefcaseBusiness,
    link: "https://www.geeksforgeeks.org/hr-interview-questions/",
  },
];

function readApplications() {
  try {
    const data = JSON.parse(localStorage.getItem(APPLICATIONS_KEY) || "[]");
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

function readTasks() {
  try {
    const saved = JSON.parse(localStorage.getItem(TASKS_KEY) || "null");
    if (!Array.isArray(saved)) return DEFAULT_TASKS;
    return DEFAULT_TASKS.map((task) => ({
      ...task,
      done: Boolean(saved.find((item) => item.id === task.id)?.done),
    }));
  } catch {
    return DEFAULT_TASKS;
  }
}

function getInterviewDate(application) {
  if (!application.interviewDate) return null;

  const date = new Date(application.interviewDate);
  if (Number.isNaN(date.getTime())) return null;

  if (application.interviewTime) {
    const [hours, minutes] = application.interviewTime.split(":").map(Number);
    if (Number.isFinite(hours) && Number.isFinite(minutes)) {
      date.setHours(hours, minutes, 0, 0);
    }
  }

  return date;
}

function getCountdown(date) {
  const difference = date.getTime() - Date.now();
  if (difference <= 0) return "Interview time has passed";

  const days = Math.floor(difference / 86400000);
  const hours = Math.floor((difference % 86400000) / 3600000);
  const minutes = Math.floor((difference % 3600000) / 60000);

  if (days > 0) return `${days} day${days === 1 ? "" : "s"} left`;
  if (hours > 0) return `${hours} hour${hours === 1 ? "" : "s"} left`;
  return `${minutes} minute${minutes === 1 ? "" : "s"} left`;
}

function formatDate(date) {
  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function PlacementPrep() {
  const [applications, setApplications] = useState(readApplications);
  const [tasks, setTasks] = useState(readTasks);
  const [activeCategory, setActiveCategory] = useState("All");

  useEffect(() => {
    const refresh = () => setApplications(readApplications());
    window.addEventListener("focus", refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener("focus", refresh);
      window.removeEventListener("storage", refresh);
    };
  }, []);

  useEffect(() => {
    localStorage.setItem(TASKS_KEY, JSON.stringify(tasks));
  }, [tasks]);

  const interviews = useMemo(() => {
    return applications
      .filter((application) => application.status !== "Withdrawn")
      .map((application) => ({
        ...application,
        scheduledDate: getInterviewDate(application),
      }))
      .filter((application) => application.scheduledDate)
      .sort((a, b) => a.scheduledDate - b.scheduledDate);
  }, [applications]);

  const upcomingInterviews = interviews.filter(
    (application) => application.scheduledDate >= new Date()
  );

  const completedInterviews = interviews.filter(
    (application) => application.scheduledDate < new Date()
  );

  const completedTasks = tasks.filter((task) => task.done).length;
  const progress = Math.round((completedTasks / tasks.length) * 100);

  const filteredTasks =
    activeCategory === "All"
      ? tasks
      : tasks.filter((task) => task.category === activeCategory);

  function toggleTask(id) {
    setTasks((current) =>
      current.map((task) =>
        task.id === id ? { ...task, done: !task.done } : task
      )
    );
  }

  return (
    <div className="placement-prep-page">
      <header className="prep-header">
        <div>
          <div className="prep-eyebrow">
            <Sparkles size={15} /> CAREER DEVELOPMENT
          </div>
          <h1>Placement Prep<span>.</span></h1>
          <p>Your next opportunity starts with the preparation you do today.</p>
        </div>
        <NavLink to="/" className="prep-back-overview">
          <span className="prep-back-arrow">←</span>
          <span>Back to Overview</span>
        </NavLink>
      </header>

      <section className="prep-welcome">
        <div className="prep-welcome-copy">
          <span className="prep-welcome-label">YOUR PLACEMENT JOURNEY</span>
          <h2>Prepare. Practice. Perform.</h2>
          <p>
            Stay consistent, track your preparation and walk into every
            interview with confidence.
          </p>
          <a href="#prep-checklist" className="prep-primary-link">
            Continue preparing <ArrowUpRight size={17} />
          </a>
        </div>
        <div className="prep-welcome-art">
          <div className="prep-art-circle">
            <Trophy size={54} />
          </div>
          <span className="prep-art-spark prep-spark-one">✦</span>
          <span className="prep-art-spark prep-spark-two">✧</span>
        </div>
      </section>

      <section className="prep-stats-grid">
        <article className="prep-stat-card">
          <div className="prep-stat-icon purple"><CalendarDays size={21} /></div>
          <div>
            <span>Upcoming interviews</span>
            <strong>{upcomingInterviews.length}</strong>
            <small>Scheduled opportunities</small>
          </div>
        </article>
        <article className="prep-stat-card">
          <div className="prep-stat-icon blue"><ClipboardCheck size={21} /></div>
          <div>
            <span>Tasks completed</span>
            <strong>{completedTasks}/{tasks.length}</strong>
            <small>Your preparation checklist</small>
          </div>
        </article>
        <article className="prep-stat-card">
          <div className="prep-stat-icon green"><Target size={21} /></div>
          <div>
            <span>Preparation progress</span>
            <strong>{progress}%</strong>
            <small>Keep moving forward</small>
          </div>
        </article>
        <article className="prep-stat-card">
          <div className="prep-stat-icon orange"><Trophy size={21} /></div>
          <div>
            <span>Past interviews</span>
            <strong>{completedInterviews.length}</strong>
            <small>Interview history</small>
          </div>
        </article>
      </section>

      <div className="prep-main-grid">
        <section className="prep-panel prep-interviews">
          <div className="prep-section-heading">
            <div>
              <span className="prep-section-kicker">STAY ON TRACK</span>
              <h2>Upcoming interviews</h2>
            </div>
            <CalendarDays size={22} />
          </div>

          {upcomingInterviews.length === 0 ? (
            <div className="prep-empty">
              <div className="prep-empty-icon"><CalendarDays size={25} /></div>
              <h3>No upcoming interviews yet</h3>
              <p>
                When an administrator schedules an interview for one of your
                applications, it will appear here automatically.
              </p>
              <NavLink to="/applications">View my applications <ArrowUpRight size={15} /></NavLink>
            </div>
          ) : (
            <div className="prep-interview-list">
              {upcomingInterviews.map((application) => (
                <article className="prep-interview-card" key={application.id}>
                  <div className="prep-company-avatar">
                    {(application.company || "C").charAt(0).toUpperCase()}
                  </div>
                  <div className="prep-interview-info">
                    <h3>{application.company}</h3>
                    <p>{application.role}</p>
                    <div className="prep-interview-meta">
                      <span><CalendarDays size={14} /> {formatDate(application.scheduledDate)}</span>
                      {application.interviewTime && (
                        <span><Clock3 size={14} /> {application.interviewTime}</span>
                      )}
                      {application.interviewMode && (
                        <span><Video size={14} /> {application.interviewMode}</span>
                      )}
                    </div>
                    {application.interviewRound && (
                      <small className="prep-round">{application.interviewRound}</small>
                    )}
                    {application.interviewLocation && (
                      <p className="prep-venue">{application.interviewLocation}</p>
                    )}
                  </div>
                  <div className="prep-countdown">
                    <strong>{getCountdown(application.scheduledDate)}</strong>
                    <span>COUNTDOWN</span>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <section className="prep-panel prep-progress-panel">
          <div className="prep-section-heading">
            <div>
              <span className="prep-section-kicker">YOUR CONSISTENCY</span>
              <h2>Preparation progress</h2>
            </div>
            <Target size={22} />
          </div>
          <div className="prep-progress-ring" style={{ "--progress": `${progress}%` }}>
            <div className="prep-progress-inner">
              <strong>{progress}%</strong>
              <span>Completed</span>
            </div>
          </div>
          <p className="prep-progress-caption">
            {completedTasks === tasks.length
              ? "Amazing work! You completed every preparation task."
              : `${tasks.length - completedTasks} tasks remaining. Small steps lead to big results.`}
          </p>
          <div className="prep-progress-bar">
            <span style={{ width: `${progress}%` }} />
          </div>
          <div className="prep-progress-legend">
            <span><i className="legend-done" /> Completed</span>
            <span><i className="legend-pending" /> Remaining</span>
          </div>
        </section>
      </div>

      <section className="prep-panel prep-checklist-panel" id="prep-checklist">
        <div className="prep-section-heading prep-checklist-heading">
          <div>
            <span className="prep-section-kicker">BUILD YOUR CONFIDENCE</span>
            <h2>Preparation checklist</h2>
            <p>Complete tasks as you prepare for your next opportunity.</p>
          </div>
          <div className="prep-checklist-count">{completedTasks} of {tasks.length} done</div>
        </div>

        <div className="prep-filter-tabs">
          {["All", "Aptitude", "Technical", "HR"].map((category) => (
            <button
              key={category}
              className={activeCategory === category ? "active" : ""}
              onClick={() => setActiveCategory(category)}
            >
              {category}
            </button>
          ))}
        </div>

        <div className="prep-task-list">
          {filteredTasks.map((task) => (
            <button
              className={`prep-task ${task.done ? "completed" : ""}`}
              key={task.id}
              onClick={() => toggleTask(task.id)}
            >
              {task.done
                ? <CheckCircle2 size={21} />
                : <Circle size={21} />}
              <span>{task.title}</span>
              <small>{task.category}</small>
            </button>
          ))}
        </div>
      </section>

      <PrepTools />
      <MockInterview />

      <section className="prep-resources-section">
        <div className="prep-section-heading">
          <div>
            <span className="prep-section-kicker">LEARN & IMPROVE</span>
            <h2>Preparation resources</h2>
            <p>Useful starting points for your placement preparation.</p>
          </div>
          <BookOpen size={23} />
        </div>
        <div className="prep-resource-grid">
          {RESOURCES.map((resource) => {
            const Icon = resource.icon;
            return (
              <a
                className="prep-resource-card"
                href={resource.link}
                target="_blank"
                rel="noreferrer"
                key={resource.title}
              >
                <div className="prep-resource-icon"><Icon size={22} /></div>
                <span>{resource.category}</span>
                <h3>{resource.title}</h3>
                <p>{resource.description}</p>
                <div className="prep-resource-link">
                  Explore resource <ArrowUpRight size={16} />
                </div>
              </a>
            );
          })}
        </div>
      </section>

      <section className="prep-history-panel">
        <div>
          <span className="prep-section-kicker">YOUR JOURNEY SO FAR</span>
          <h2>Interview history</h2>
          <p>Past scheduled interviews are listed here.</p>
        </div>
        {completedInterviews.length === 0 ? (
          <div className="prep-history-empty">
            <PlayCircle size={21} />
            <span>Your interview history will appear here after scheduled interview dates pass.</span>
          </div>
        ) : (
          <div className="prep-history-list">
            {completedInterviews.map((application) => (
              <div className="prep-history-item" key={application.id}>
                <div>
                  <strong>{application.company}</strong>
                  <span>{application.role}</span>
                </div>
                <small>{formatDate(application.scheduledDate)}</small>
                <span className="prep-history-status">{application.status || "Scheduled"}</span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default PlacementPrep;



