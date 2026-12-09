import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import CampaignForm from '../components/campaigns/CampaignForm';
import Modal from '../components/common/Modal';
import { CAMPAIGN_STATUSES, CAMPAIGN_TYPES, deleteCampaign, listCampaigns, saveCampaign } from '../services/campaignService';

export default function Campaigns() {
  const [all, setAll] = useState(null);
  const [error, setError] = useState('');
  const [f, setF] = useState({ search: '', type: '', status: '' });
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);

  const load = useCallback(async () => {
    try { setAll(await listCampaigns()); } catch (e) { setError(e.message); }
  }, []);
  useEffect(() => { load(); }, [load]);

  const shown = (all || []).filter((c) => (!f.search || c.name.toLowerCase().includes(f.search.toLowerCase())) && (!f.type || c.type === f.type) && (!f.status || c.status === f.status));
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  return (
    <div className="stack">
      <div className="toolbar">
        <input placeholder="Search campaigns" value={f.search} onChange={set('search')} aria-label="Search campaigns" />
        <select value={f.type} onChange={set('type')} aria-label="Type"><option value="">All types</option>{CAMPAIGN_TYPES.map((t) => <option key={t}>{t}</option>)}</select>
        <select value={f.status} onChange={set('status')} aria-label="Status"><option value="">All statuses</option>{CAMPAIGN_STATUSES.map((s) => <option key={s}>{s}</option>)}</select>
        <button onClick={() => setEditing({})}><Plus size={16} /> Create campaign</button>
      </div>
      {error && <p className="error" role="alert">{error}</p>}
      <div className="panel">
        {!all ? <p className="muted">Loading campaigns…</p> : shown.length === 0 ? <p className="muted">No campaigns found. Create one to get started.</p> : (
          <div className="scroll"><table><thead><tr><th>Name</th><th>Type</th><th>Status</th><th>Start</th><th>End</th><th>Leads</th><th>Converted</th><th>Conversion</th><th /></tr></thead><tbody>
            {shown.map((c) => (
              <tr key={c.id}>
                <td><Link to={`/campaigns/${c.id}`}>{c.name}</Link></td><td>{c.type}</td><td><span className="badge">{c.status}</span></td>
                <td>{c.start_date || '-'}</td><td>{c.end_date || '-'}</td><td>{c.total}</td><td>{c.converted}</td><td>{c.rate}%</td>
                <td className="rowactions"><button className="icon" aria-label="Edit campaign" onClick={() => setEditing(c)}><Pencil size={16} /></button><button className="icon" aria-label="Delete campaign" onClick={() => setDeleting(c)}><Trash2 size={16} /></button></td>
              </tr>
            ))}
          </tbody></table></div>
        )}
      </div>
      {editing && <CampaignForm campaign={editing.id ? editing : null} onClose={() => setEditing(null)} onSave={async (v) => { await saveCampaign(v, editing.id); setEditing(null); await load(); }} />}
      {deleting && (
        <Modal title="Delete campaign?" onClose={() => setDeleting(null)}>
          <p>"{deleting.name}" will be deleted. Its {deleting.total} leads are kept but will no longer belong to a campaign.</p>
          <div className="actions"><button className="secondary" onClick={() => setDeleting(null)}>Cancel</button><button className="danger" onClick={async () => { try { await deleteCampaign(deleting.id); setDeleting(null); await load(); } catch (e) { setError(e.message); setDeleting(null); } }}>Delete campaign</button></div>
        </Modal>
      )}
    </div>
  );
}
