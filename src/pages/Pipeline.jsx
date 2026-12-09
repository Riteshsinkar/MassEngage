import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { STATUSES, listCampaignOptions, listPipelineLeads, updateStatus } from '../services/leadService';

export default function Pipeline() {
  const [leads, setLeads] = useState(null);
  const [campaigns, setCampaigns] = useState([]);
  const [campaign, setCampaign] = useState('');
  const [error, setError] = useState('');
  const [overColumn, setOverColumn] = useState('');

  useEffect(() => {
    Promise.all([listPipelineLeads(), listCampaignOptions()])
      .then(([l, c]) => { setLeads(l); setCampaigns(c); })
      .catch((e) => setError(e.message));
  }, []);

  async function move(id, status) {
    const before = leads;
    const lead = before.find((l) => l.id === id);
    if (!lead || lead.status === status) return;
    setError('');
    setLeads(before.map((l) => (l.id === id ? { ...l, status } : l)));
    try {
      await updateStatus(id, status);
    } catch (e) {
      setLeads(before);
      setError(`Could not move the lead: ${e.message}`);
    }
  }

  if (!leads) return error ? <p className="error" role="alert">{error}</p> : <p className="muted">Loading pipeline…</p>;
  const shown = campaign ? leads.filter((l) => l.campaign_id === campaign) : leads;

  return (
    <div className="stack">
      <div className="toolbar">
        <select value={campaign} onChange={(e) => setCampaign(e.target.value)} aria-label="Filter by campaign"><option value="">All campaigns</option>{campaigns.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
        <span className="muted">Drag a card to another column, or use the status menu on the card.</span>
      </div>
      {error && <p className="error" role="alert">{error}</p>}
      <div className="board">
        {STATUSES.map((status) => {
          const cards = shown.filter((l) => l.status === status);
          return (
            <section key={status} className={`column ${overColumn === status ? 'over' : ''}`}
              onDragOver={(e) => { e.preventDefault(); setOverColumn(status); }}
              onDragLeave={() => setOverColumn('')}
              onDrop={(e) => { e.preventDefault(); setOverColumn(''); move(e.dataTransfer.getData('text/plain'), status); }}>
              <h4><span className={`badge ${status}`}>{status}</span> <span className="muted">{cards.length}</span></h4>
              {cards.length === 0 && <p className="muted small">No leads</p>}
              {cards.map((l) => (
                <article key={l.id} className="lcard" draggable onDragStart={(e) => e.dataTransfer.setData('text/plain', l.id)}>
                  <Link to={`/leads/${l.id}`}>{l.first_name} {l.last_name}</Link>
                  <span className="muted small">{l.company || 'No company'}</span>
                  <span className="muted small">{l.campaigns?.name || 'No campaign'}</span>
                  <select value={l.status} onChange={(e) => move(l.id, e.target.value)} aria-label="Change status">{STATUSES.map((s) => <option key={s}>{s}</option>)}</select>
                </article>
              ))}
            </section>
          );
        })}
      </div>
    </div>
  );
}
