import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import LeadForm from '../components/leads/LeadForm';
import Modal from '../components/common/Modal';
import { STATUSES, deleteLead, getLead, listCampaignOptions, saveLead, updateStatus } from '../services/leadService';
import { ACTIVITY_TYPES, addActivity, listLeadActivities } from '../services/activityService';

export default function LeadDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [lead, setLead] = useState(undefined);
  const [activities, setActivities] = useState([]);
  const [campaigns, setCampaigns] = useState([]);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [entry, setEntry] = useState({ type: 'Note', description: '' });

  const load = useCallback(async () => {
    try {
      const [l, a, c] = await Promise.all([getLead(id), listLeadActivities(id), listCampaignOptions()]);
      setLead(l); setActivities(a); setCampaigns(c);
    } catch (e) { setError(e.message); }
  }, [id]);
  useEffect(() => { load(); }, [load]);

  const act = async (fn) => { try { setError(''); await fn(); await load(); } catch (e) { setError(e.message); } };

  if (error && lead === undefined) return <p className="error" role="alert">{error}</p>;
  if (lead === undefined) return <p className="muted">Loading lead…</p>;
  if (lead === null) return <p>Lead not found. <Link to="/leads">Back to leads</Link></p>;

  const d = (v) => (v ? new Date(v).toLocaleString() : '-');
  const rows = (pairs) => <dl className="details">{pairs.map(([k, v]) => <div key={k}><dt className="muted">{k}</dt><dd>{v || '-'}</dd></div>)}</dl>;

  return (
    <div className="stack">
      <Link to="/leads">Back to leads</Link>
      {error && <p className="error" role="alert">{error}</p>}
      <div className="panel header">
        <div><h3>{lead.first_name} {lead.last_name}</h3><span className="muted">{lead.job_title}{lead.job_title && lead.company ? ' at ' : ''}{lead.company}</span></div>
        <div className="actions">
          <select className={`badge ${lead.status}`} value={lead.status} aria-label="Lead status" onChange={(e) => act(() => updateStatus(id, e.target.value))}>{STATUSES.map((s) => <option key={s}>{s}</option>)}</select>
          <button className="secondary" onClick={() => setEditing(true)}>Edit</button>
          <button className="danger" onClick={() => setDeleting(true)}>Delete</button>
        </div>
      </div>
      <div className="grid2">
        <div className="panel"><h3>Contact</h3>{rows([['Email', lead.email], ['Phone', lead.phone], ['Country', lead.country], ['City', lead.city]])}</div>
        <div className="panel"><h3>Company and campaign</h3>{rows([['Company', lead.company], ['Job title', lead.job_title], ['Campaign', lead.campaigns?.name], ['Lead source', lead.source], ['Assigned to', lead.assigned_to], ['Created', d(lead.created_at)], ['Updated', d(lead.updated_at)]])}</div>
      </div>
      <div className="panel">
        <h3>Notes and activity</h3>
        <form className="entry" onSubmit={(e) => { e.preventDefault(); if (!entry.description.trim()) return; act(async () => { await addActivity(id, entry.type, entry.description); setEntry({ ...entry, description: '' }); }); }}>
          <select value={entry.type} onChange={(e) => setEntry({ ...entry, type: e.target.value })} aria-label="Activity type">{ACTIVITY_TYPES.map((t) => <option key={t}>{t}</option>)}</select>
          <input value={entry.description} onChange={(e) => setEntry({ ...entry, description: e.target.value })} placeholder="What happened?" aria-label="Description" />
          <button>Add</button>
        </form>
        {activities.length === 0 ? <p className="muted">No activity yet. Add a note or record a call above.</p> : (
          <ul className="timeline">{activities.map((a) => <li key={a.id}><strong>{a.type}</strong> <span className="muted">{d(a.activity_date)}</span><br />{a.description}</li>)}</ul>
        )}
      </div>
      {editing && <LeadForm lead={lead} campaigns={campaigns} onClose={() => setEditing(false)} onSave={async (v) => { await saveLead(v, id); setEditing(false); await load(); }} />}
      {deleting && (
        <Modal title="Delete lead?" onClose={() => setDeleting(false)}>
          <p>This lead and all of its activities will be permanently deleted.</p>
          <div className="actions"><button className="secondary" onClick={() => setDeleting(false)}>Cancel</button><button className="danger" onClick={() => act(async () => { await deleteLead(id); navigate('/leads'); })}>Delete lead</button></div>
        </Modal>
      )}
    </div>
  );
}
