import { useState } from "react";
import { Plus, Pencil, Trash2, CalendarDays } from "lucide-react";
import AdminSidebar from "../components/AdminSidebar";
import { getEvents, saveEvents } from "../components/adminData";
import "./AdminDashboard.css";

const blank = { title:"", date:"", time:"", venue:"", category:"Technology", capacity:"100", registrations:0, status:"Upcoming" };

export default function AdminEvents() {
  const [events, setEvents] = useState(getEvents);
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(blank);
  const [search, setSearch] = useState("");

  const persist = data => { setEvents(data); saveEvents(data); };
  const openAdd = () => { setEditing(null); setForm(blank); setModal(true); };
  const openEdit = event => { setEditing(event.id); setForm({ ...event }); setModal(true); };

  const submit = e => {
    e.preventDefault();
    if (editing !== null) persist(events.map(item => item.id === editing ? { ...form, id: editing, capacity: Number(form.capacity) } : item));
    else persist([{ ...form, id: Date.now(), capacity: Number(form.capacity), registrations: 0 }, ...events]);
    setModal(false);
  };

  const remove = id => { if (window.confirm("Delete this event?")) persist(events.filter(item => item.id !== id)); };
  const filtered = events.filter(item => `${item.title} ${item.category} ${item.venue}`.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="admin-layout"><AdminSidebar /><main className="admin-main">
      <div className="admin-topbar"><span className="admin-breadcrumb">Workspace / Events</span><div className="admin-top-actions"><span className="admin-top-label">Administrator</span><div className="admin-avatar">AD</div></div></div>
      <header className="admin-heading"><div className="admin-eyebrow">CAMPUS ACTIVITIES</div><h1>Events management.</h1><p>Create, update and manage campus events and registrations.</p></header>
      <section className="admin-panel">
        <div className="admin-panel-header"><div><h2>All events ({events.length})</h2><p>Your campus event directory</p></div><button className="admin-primary-btn" onClick={openAdd}><Plus size={16} /> Add event</button></div>
        <input className="admin-search" placeholder="Search events..." value={search} onChange={e => setSearch(e.target.value)} />
        <div className="admin-table-wrap" style={{marginTop:18}}><table className="admin-table">
          <thead><tr><th>Event</th><th>Date & time</th><th>Venue</th><th>Registrations</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>{filtered.map(event => <tr key={event.id}>
            <td><strong>{event.title}</strong><br/><small>{event.category}</small></td><td>{event.date}<br/><small>{event.time}</small></td><td>{event.venue}</td><td>{event.registrations} / {event.capacity}</td><td><span className="admin-status upcoming">{event.status}</span></td>
            <td><div className="admin-actions"><button className="admin-icon-btn" title="Edit" onClick={() => openEdit(event)}><Pencil size={14}/></button><button className="admin-icon-btn" title="Delete" onClick={() => remove(event.id)}><Trash2 size={14}/></button></div></td>
          </tr>)}</tbody>
        </table>{filtered.length === 0 && <div className="admin-empty">No events found.</div>}</div>
      </section>
      {modal && <div className="admin-modal-backdrop"><div className="admin-modal">
        <h2>{editing !== null ? "Edit event" : "Create a new event"}</h2><p>Enter the event details below.</p>
        <form className="admin-form" onSubmit={submit}>
          <div className="admin-form-field"><label>Event title</label><input required value={form.title} onChange={e=>setForm({...form,title:e.target.value})} placeholder="e.g. Annual Tech Fest"/></div>
          <div className="admin-form-grid">
            <div className="admin-form-field"><label>Date</label><input type="date" required value={form.date} onChange={e=>setForm({...form,date:e.target.value})}/></div>
            <div className="admin-form-field"><label>Time</label><input required value={form.time} onChange={e=>setForm({...form,time:e.target.value})} placeholder="10:00 AM"/></div>
            <div className="admin-form-field"><label>Category</label><select value={form.category} onChange={e=>setForm({...form,category:e.target.value})}><option>Technology</option><option>Cultural</option><option>Workshop</option><option>Sports</option><option>Academic</option></select></div>
            <div className="admin-form-field"><label>Capacity</label><input type="number" min="1" required value={form.capacity} onChange={e=>setForm({...form,capacity:e.target.value})}/></div>
          </div>
          <div className="admin-form-field"><label>Venue</label><input required value={form.venue} onChange={e=>setForm({...form,venue:e.target.value})} placeholder="Event location"/></div>
          <div className="admin-modal-actions"><button type="button" className="admin-secondary-btn" onClick={()=>setModal(false)}>Cancel</button><button className="admin-primary-btn" type="submit"><CalendarDays size={15}/> Save event</button></div>
        </form>
      </div></div>}
    </main></div>
  );
}
