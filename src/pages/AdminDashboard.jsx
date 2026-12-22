import { Users, CalendarDays, BriefcaseBusiness, ClipboardList, ArrowUpRight } from "lucide-react";
import AdminSidebar from "../components/AdminSidebar";
import { getEvents, getPlacements, getStudents } from "../components/adminData";
import "./AdminDashboard.css";

export default function AdminDashboard() {
  const events = getEvents();
  const placements = getPlacements();
  const students = getStudents();

  const stats = [
    { label: "Total students", value: students.length, icon: Users, foot: "Student records" },
    { label: "Campus events", value: events.length, icon: CalendarDays, foot: "Events listed" },
    { label: "Opportunities", value: placements.length, icon: BriefcaseBusiness, foot: "Placement listings" },
    { label: "Event registrations", value: events.reduce((sum, event) => sum + Number(event.registrations || 0), 0), icon: ClipboardList, foot: "Across all events" }
  ];

  return (
    <div className="admin-layout">
      <AdminSidebar />
      <main className="admin-main">
        <div className="admin-topbar">
          <span className="admin-breadcrumb">Workspace / Overview</span>
          <div className="admin-top-actions"><span className="admin-top-label">Administrator</span><div className="admin-avatar">AD</div></div>
        </div>
        <header className="admin-heading">
          <div className="admin-eyebrow">CAMPUSCONNECT ADMINISTRATION</div>
          <h1>Good evening, Admin.</h1>
          <p>Here's what's happening across your campus today.</p>
        </header>

        <section className="admin-stats">
          {stats.map(({ label, value, icon: Icon, foot }) => (
            <article className="admin-stat-card" key={label}>
              <div className="admin-stat-top"><span>{label}</span><div className="admin-stat-icon"><Icon size={19} /></div></div>
              <div className="admin-stat-value">{value}</div>
              <div className="admin-stat-foot">{foot}</div>
            </article>
          ))}
        </section>

        <section className="admin-panel">
          <div className="admin-panel-header"><div><h2>Recent campus events</h2><p>Quick overview of your event listings</p></div><a href="/admin/events" className="admin-dashboard-link">Manage events <ArrowUpRight size={14} /></a></div>
          <div className="admin-table-wrap"><table className="admin-table">
            <thead><tr><th>Event</th><th>Date</th><th>Registrations</th><th>Status</th></tr></thead>
            <tbody>{events.slice(0, 5).map(event => <tr key={event.id}><td><strong>{event.title}</strong></td><td>{event.date}</td><td>{event.registrations} / {event.capacity}</td><td><span className="admin-status upcoming">{event.status}</span></td></tr>)}</tbody>
          </table></div>
        </section>

        <section className="admin-panel">
          <div className="admin-panel-header"><div><h2>Latest placement opportunities</h2><p>Opportunities available to students</p></div><a href="/admin/placements" className="admin-dashboard-link">Manage placements <ArrowUpRight size={14} /></a></div>
          <div className="admin-table-wrap"><table className="admin-table">
            <thead><tr><th>Company</th><th>Role</th><th>Type</th><th>Deadline</th></tr></thead>
            <tbody>{placements.slice(0, 5).map(job => <tr key={job.id}><td><strong>{job.company}</strong></td><td>{job.role}</td><td>{job.type}</td><td>{job.deadline}</td></tr>)}</tbody>
          </table></div>
        </section>
      </main>
    </div>
  );
}
