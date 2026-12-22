import { useState } from "react";
import { Plus, Pencil, Trash2, BriefcaseBusiness } from "lucide-react";
import AdminSidebar from "../components/AdminSidebar";
import { getPlacements, savePlacements } from "../components/adminData";
import "./AdminDashboard.css";

const blank = { company:"", role:"", package:"", eligibility:"", deadline:"", type:"Internship" };

export default function AdminPlacements() {
  const [jobs,setJobs] = useState(getPlacements);
  const [modal,setModal] = useState(false);
  const [editing,setEditing] = useState(null);
  const [form,setForm] = useState(blank);
  const [search,setSearch] = useState("");
  const persist = data => { setJobs(data); savePlacements(data); };
  const openAdd = () => { setEditing(null);setForm(blank);setModal(true); };
  const openEdit = job => { setEditing(job.id);setForm({...job});setModal(true); };
  const submit = e => {
    e.preventDefault();
    if(editing !== null) persist(jobs.map(job=>job.id===editing?{...form,id:editing}:job));
    else persist([{...form,id:Date.now()},...jobs]);
    setModal(false);
  };
  const remove = id => { if(window.confirm("Delete this opportunity?")) persist(jobs.filter(job=>job.id!==id)); };
  const filtered = jobs.filter(job=>`${job.company} ${job.role} ${job.type}`.toLowerCase().includes(search.toLowerCase()));

  return <div className="admin-layout"><AdminSidebar/><main className="admin-main">
    <div className="admin-topbar"><span className="admin-breadcrumb">Workspace / Placements</span><div className="admin-top-actions"><span className="admin-top-label">Administrator</span><div className="admin-avatar">AD</div></div></div>
    <header className="admin-heading"><div className="admin-eyebrow">CAREER OPPORTUNITIES</div><h1>Placements management.</h1><p>Publish opportunities and keep students informed about career openings.</p></header>
    <section className="admin-panel">
      <div className="admin-panel-header"><div><h2>All opportunities ({jobs.length})</h2><p>Internships and full-time roles</p></div><button className="admin-primary-btn" onClick={openAdd}><Plus size={16}/> Add opportunity</button></div>
      <input className="admin-search" placeholder="Search company or role..." value={search} onChange={e=>setSearch(e.target.value)}/>
      <div className="admin-table-wrap" style={{marginTop:18}}><table className="admin-table">
        <thead><tr><th>Company</th><th>Role</th><th>Package</th><th>Eligibility</th><th>Deadline</th><th>Type</th><th>Actions</th></tr></thead>
        <tbody>{filtered.map(job=><tr key={job.id}><td><strong>{job.company}</strong></td><td>{job.role}</td><td>{job.package}</td><td>{job.eligibility}</td><td>{job.deadline}</td><td><span className="admin-status upcoming">{job.type}</span></td><td><div className="admin-actions"><button className="admin-icon-btn" onClick={()=>openEdit(job)} title="Edit"><Pencil size={14}/></button><button className="admin-icon-btn" onClick={()=>remove(job.id)} title="Delete"><Trash2 size={14}/></button></div></td></tr>)}</tbody>
      </table>{filtered.length===0&&<div className="admin-empty">No opportunities found.</div>}</div>
    </section>
    {modal&&<div className="admin-modal-backdrop"><div className="admin-modal"><h2>{editing!==null?"Edit opportunity":"Add placement opportunity"}</h2><p>Provide the job and eligibility information.</p>
      <form className="admin-form" onSubmit={submit}>
        <div className="admin-form-grid">
          <div className="admin-form-field"><label>Company</label><input required value={form.company} onChange={e=>setForm({...form,company:e.target.value})} placeholder="Company name"/></div>
          <div className="admin-form-field"><label>Job role</label><input required value={form.role} onChange={e=>setForm({...form,role:e.target.value})} placeholder="Software Engineer"/></div>
          <div className="admin-form-field"><label>Package / stipend</label><input required value={form.package} onChange={e=>setForm({...form,package:e.target.value})} placeholder="₹ 10 LPA"/></div>
          <div className="admin-form-field"><label>Eligibility</label><input required value={form.eligibility} onChange={e=>setForm({...form,eligibility:e.target.value})} placeholder="7.0 CGPA"/></div>
          <div className="admin-form-field"><label>Application deadline</label><input type="date" required value={form.deadline} onChange={e=>setForm({...form,deadline:e.target.value})}/></div>
          <div className="admin-form-field"><label>Opportunity type</label><select value={form.type} onChange={e=>setForm({...form,type:e.target.value})}><option>Internship</option><option>Full-time</option><option>Part-time</option></select></div>
        </div>
        <div className="admin-modal-actions"><button type="button" className="admin-secondary-btn" onClick={()=>setModal(false)}>Cancel</button><button type="submit" className="admin-primary-btn"><BriefcaseBusiness size={15}/> Save opportunity</button></div>
      </form>
    </div></div>}
  </main></div>;
}
