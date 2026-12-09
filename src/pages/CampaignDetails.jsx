import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import CampaignForm from '../components/campaigns/CampaignForm';
import Modal from '../components/common/Modal';
import { deleteCampaign, getCampaign, saveCampaign } from '../services/campaignService';

export default function CampaignDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [c, setC] = useState(undefined);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    try { setC(await getCampaign(id)); } catch (e) { setError(e.message); }
  }, [id]);
  useEffect(() => { load(); }, [load]);

  if (error) return <p className="error" role="alert">{error}</p>;
  if (c === undefined) return <p className="muted">Loading campaign…</p>;
  if (c === null) return <p>Campaign not found. <Link to="/campaigns">Back to campaigns</Link></p>;

  const leads = [...c.leads].sort((a, b) => b.created_at.localeCompare(a.created_at));
  return (
    <div className="stack">
      <Link to="/campaigns">Back to campaigns</Link>
      <div className="panel header">
        <div><h3>{c.name}</h3><span className="muted">{c.type} - {c.status}</span></div>
        <div className="actions"><button className="secondary" onClick={() => setEditing(true)}>Edit</button><button className="danger" onClick={() => setDeleting(true)}>Delete</button></div>
      </div>
      <div className="cards">
        {[['Total leads', c.total], ['Converted', c.converted], ['Conversion rate', `${c.rate}%`]].map(([k, v]) => <div className="panel stat" key={k}><span className="muted">{k}</span><strong>{v}</strong></div>)}
      </div>
      <div className="panel"><h3>Details</h3>
        <dl className="details">
          <div><dt className="muted">Description</dt><dd>{c.description || '-'}</dd></div>
          <div><dt className="muted">Start date</dt><dd>{c.start_date || '-'}</dd></div>
          <div><dt className="muted">End date</dt><dd>{c.end_date || '-'}</dd></div>
        </dl>
      </div>
      <div className="panel"><h3>Leads in this campaign</h3>
        {leads.length === 0 ? <p className="muted">No leads yet. Assign this campaign to a lead from the Leads page.</p> : (
          <div className="scroll"><table><thead><tr><th>Name</th><th>Email</th><th>Company</th><th>Status</th><th>Created</th></tr></thead><tbody>
            {leads.map((l) => <tr key={l.id}><td><Link to={`/leads/${l.id}`}>{l.first_name} {l.last_name}</Link></td><td>{l.email}</td><td>{l.company || '-'}</td><td><span className={`badge ${l.status}`}>{l.status}</span></td><td>{new Date(l.created_at).toLocaleDateString()}</td></tr>)}
          </tbody></table></div>
        )}
      </div>
      {editing && <CampaignForm campaign={c} onClose={() => setEditing(false)} onSave={async (v) => { await saveCampaign(v, id); setEditing(false); await load(); }} />}
      {deleting && (
        <Modal title="Delete campaign?" onClose={() => setDeleting(false)}>
          <p>This campaign will be deleted. Its leads are kept but will no longer belong to a campaign.</p>
          <div className="actions"><button className="secondary" onClick={() => setDeleting(false)}>Cancel</button><button className="danger" onClick={async () => { try { await deleteCampaign(id); navigate('/campaigns'); } catch (e) { setError(e.message); setDeleting(false); } }}>Delete campaign</button></div>
        </Modal>
      )}
    </div>
  );
}
