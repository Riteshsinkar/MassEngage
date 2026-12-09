import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Trash2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { ACTIVITY_TYPES, addActivityAt, deleteActivity, listActivities, listLeadOptions, setDone } from '../services/activityService';

const nowLocal = () => new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16);

export default function Activities() {
  const { session } = useAuth();
  const [items, setItems] = useState(null);
  const [leads, setLeads] = useState([]);
  const [type, setType] = useState('');
  const [error, setError] = useState('');
  const [form, setForm] = useState({ lead_id: '', type: 'Call', description: '', when: nowLocal(), due: '' });
  const [formError, setFormError] = useState('');

  const load = useCallback(async () => {
    try { setItems(await listActivities(type)); } catch (e) { setError(e.message); }
  }, [type]);
  useEffect(() => { load(); }, [load]);
  useEffect(() => { listLeadOptions().then(setLeads).catch((e) => setError(e.message)); }, []);

  async function submit(e) {
    e.preventDefault();
    if (!form.lead_id) return setFormError('Choose a lead.');
    if (!form.description.trim()) return setFormError('Enter a description.');
    if (!form.when) return setFormError('Choose a date and time.');
    setFormError('');
    try {
      await addActivityAt(form.lead_id, form.type, form.description, form.when, form.due);
      window.dispatchEvent(new Event('activities-changed'));
      setForm({ ...form, description: '', when: nowLocal(), due: '' });
      await load();
    } catch (err) { setFormError(err.message); }
  }

  return (
    <div className="stack">
      <div className="panel"><h3>Add activity</h3>
        <form className="entry" onSubmit={submit} noValidate>
          <select value={form.lead_id} onChange={(e) => setForm({ ...form, lead_id: e.target.value })} aria-label="Lead"><option value="">Select lead</option>{leads.map((l) => <option key={l.id} value={l.id}>{l.first_name} {l.last_name}</option>)}</select>
          <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} aria-label="Type">{ACTIVITY_TYPES.map((t) => <option key={t}>{t}</option>)}</select>
          <input type="datetime-local" value={form.when} onChange={(e) => setForm({ ...form, when: e.target.value })} aria-label="Date" />
          <label className="inline small">Follow-up due <input type="datetime-local" value={form.due} onChange={(e) => setForm({ ...form, due: e.target.value })} /></label>
          <input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Description" aria-label="Description" />
          <button>Add</button>
        </form>
        {formError && <p className="error" role="alert">{formError}</p>}
      </div>
      <div className="toolbar"><select value={type} onChange={(e) => setType(e.target.value)} aria-label="Filter by type"><option value="">All types</option>{ACTIVITY_TYPES.map((t) => <option key={t}>{t}</option>)}</select></div>
      {error && <p className="error" role="alert">{error}</p>}
      <div className="panel"><h3>Timeline</h3>
        {!items ? <p className="muted">Loading activities…</p> : items.length === 0 ? <p className="muted">No activities yet.</p> : (
          <ul className="timeline">{items.map((a) => (
            <li key={a.id}>
              <strong>{a.type}</strong> with <Link to={`/leads/${a.lead_id}`}>{a.leads?.first_name} {a.leads?.last_name}</Link> <span className="muted">{new Date(a.activity_date).toLocaleString()} by {session.user.email}</span>
              <button className="icon" aria-label="Delete activity" onClick={async () => { try { await deleteActivity(a.id); window.dispatchEvent(new Event('activities-changed')); await load(); } catch (e) { setError(e.message); } }}><Trash2 size={14} /></button>
              <br />{a.description}
              {a.due_at && (
                <span className={!a.done && new Date(a.due_at) < new Date() ? 'error' : 'muted'}> Due {new Date(a.due_at).toLocaleString()}{a.done ? ' (done)' : ''}{' '}
                  <button type="button" className="secondary mini" onClick={async () => { try { await setDone(a.id, !a.done); window.dispatchEvent(new Event('activities-changed')); await load(); } catch (e) { setError(e.message); } }}>{a.done ? 'Reopen' : 'Mark done'}</button>
                </span>
              )}
            </li>))}
          </ul>
        )}
      </div>
    </div>
  );
}
