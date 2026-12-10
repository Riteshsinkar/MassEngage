import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Download, Pencil, Plus, Trash2 } from 'lucide-react';
import LeadForm from '../components/leads/LeadForm';
import Skeleton from '../components/common/Skeleton';
import Modal from '../components/common/Modal';
import { SORTS, SOURCES, STATUSES, deleteLead, downloadCsv, leadsToCsv, listAllLeads, listCampaignOptions, listLeads, saveLead, updateStatus } from '../services/leadService';

const PAGE_SIZE = 10;

export default function Leads() {
  const [params] = useSearchParams();
  const [filters, setFilters] = useState({ search: params.get('q') || '', status: '', campaign: '', source: '', sort: 'created_desc' });
  const [applied, setApplied] = useState(filters);
  const [page, setPage] = useState(0);
  const [data, setData] = useState({ rows: [], total: 0 });
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);

  useEffect(() => { setFilters((f) => ({ ...f, search: params.get('q') || '' })); }, [params]);
  useEffect(() => {
    const t = setTimeout(() => { setApplied(filters); setPage(0); }, 300);
    return () => clearTimeout(t);
  }, [filters]);
  useEffect(() => { listCampaignOptions().then(setCampaigns).catch((e) => setError(e.message)); }, []);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try { setData(await listLeads(applied, page, PAGE_SIZE)); } catch (e) { setError(e.message); } finally { setLoading(false); }
  }, [applied, page]);
  useEffect(() => { load(); }, [load]);

  const act = async (fn) => { try { await fn(); await load(); } catch (e) { setError(e.message); } };
  const setF = (k) => (e) => setFilters({ ...filters, [k]: e.target.value });
  const pages = Math.max(1, Math.ceil(data.total / PAGE_SIZE));

  return (
    <div className="stack">
      <div className="toolbar">
        <input placeholder="Search name, email, company, phone" value={filters.search} onChange={setF('search')} aria-label="Search leads" />
        <select value={filters.status} onChange={setF('status')} aria-label="Status"><option value="">All statuses</option>{STATUSES.map((s) => <option key={s}>{s}</option>)}</select>
        <select value={filters.campaign} onChange={setF('campaign')} aria-label="Campaign"><option value="">All campaigns</option>{campaigns.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
        <select value={filters.source} onChange={setF('source')} aria-label="Source"><option value="">All sources</option>{SOURCES.map((s) => <option key={s}>{s}</option>)}</select>
        <select value={filters.sort} onChange={setF('sort')} aria-label="Sort">{Object.entries(SORTS).map(([k, [label]]) => <option key={k} value={k}>{label}</option>)}</select>
        <button className="secondary" onClick={() => act(async () => downloadCsv(leadsToCsv(await listAllLeads(applied)), 'leads.csv'))}><Download size={16} /> Export CSV</button>
        <button onClick={() => setEditing({})}><Plus size={16} /> Add lead</button>
      </div>
      {error && <p className="error" role="alert">{error}</p>}
      <div className="panel">
        {loading ? <Skeleton rows={6} /> : data.rows.length === 0 ? <p className="muted">No leads match. Add a lead or clear the filters.</p> : (
          <div className="scroll"><table><thead><tr><th>ID</th><th>Name</th><th>Email</th><th>Company</th><th>Campaign</th><th>Source</th><th>Status</th><th>Created</th><th /></tr></thead><tbody>
            {data.rows.map((l) => (
              <tr key={l.id}>
                <td>{l.id.slice(0, 8)}</td>
                <td><Link to={`/leads/${l.id}`}>{l.first_name} {l.last_name}</Link></td>
                <td>{l.email}</td><td>{l.company || '-'}</td><td>{l.campaigns?.name || '-'}</td><td>{l.source || '-'}</td>
                <td><select className={`badge ${l.status}`} value={l.status} aria-label="Change status" onChange={(e) => act(() => updateStatus(l.id, e.target.value))}>{STATUSES.map((s) => <option key={s}>{s}</option>)}</select></td>
                <td>{new Date(l.created_at).toLocaleDateString()}</td>
                <td className="rowactions"><button className="icon" aria-label="Edit lead" onClick={() => setEditing(l)}><Pencil size={16} /></button><button className="icon" aria-label="Delete lead" onClick={() => setDeleting(l)}><Trash2 size={16} /></button></td>
              </tr>
            ))}
          </tbody></table></div>
        )}
        <div className="pager"><span className="muted">{data.total} leads</span><button className="secondary" disabled={page === 0} onClick={() => setPage(page - 1)}>Previous</button><span>Page {page + 1} of {pages}</span><button className="secondary" disabled={page + 1 >= pages} onClick={() => setPage(page + 1)}>Next</button></div>
      </div>
      {editing && <LeadForm lead={editing.id ? editing : null} campaigns={campaigns} onClose={() => setEditing(null)} onSave={async (v) => { await saveLead(v, editing.id); setEditing(null); await load(); }} />}
      {deleting && (
        <Modal title="Delete lead?" onClose={() => setDeleting(null)}>
          <p>{deleting.first_name} {deleting.last_name} and all of their activities will be permanently deleted.</p>
          <div className="actions"><button className="secondary" onClick={() => setDeleting(null)}>Cancel</button><button className="danger" onClick={() => act(async () => { await deleteLead(deleting.id); setDeleting(null); })}>Delete lead</button></div>
        </Modal>
      )}
    </div>
  );
}
