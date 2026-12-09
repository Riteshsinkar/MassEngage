import { useEffect, useMemo, useState } from 'react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Download } from 'lucide-react';
import { buildReport, fetchReportLeads, reportToCsv } from '../services/reportService';
import { downloadCsv } from '../services/leadService';

function Chart({ data, color }) {
  return (
    <ResponsiveContainer width="100%" height={240}>
      <BarChart data={data}><CartesianGrid stroke="#e6ebf0" /><XAxis dataKey="name" /><YAxis allowDecimals={false} /><Tooltip /><Bar dataKey="leads" fill={color} radius={[4, 4, 0, 0]} /></BarChart>
    </ResponsiveContainer>
  );
}

export default function Reports() {
  const [range, setRange] = useState({ from: '', to: '' });
  const [leads, setLeads] = useState(null);
  const [error, setError] = useState('');
  const invalid = range.from && range.to && range.to < range.from;

  useEffect(() => {
    if (invalid) return;
    setLeads(null);
    setError('');
    fetchReportLeads(range.from, range.to).then(setLeads).catch((e) => setError(e.message));
  }, [range, invalid]);

  const r = useMemo(() => (leads ? buildReport(leads) : null), [leads]);

  return (
    <div className="stack">
      <div className="toolbar">
        <label className="inline">From <input type="date" value={range.from} onChange={(e) => setRange({ ...range, from: e.target.value })} /></label>
        <label className="inline">To <input type="date" value={range.to} onChange={(e) => setRange({ ...range, to: e.target.value })} /></label>
        <button className="secondary" onClick={() => setRange({ from: '', to: '' })}>Clear dates</button>
        <button disabled={!r} onClick={() => downloadCsv(reportToCsv(r), 'massengage-report.csv')}><Download size={16} /> Export CSV</button>
      </div>
      {invalid && <p className="error" role="alert">The end date must be on or after the start date.</p>}
      {error && <p className="error" role="alert">{error}</p>}
      {!r && !invalid && !error && <p className="muted">Loading report…</p>}
      {r && (
        <>
          <div className="cards">
            {[['Total leads', r.total], ['Converted', r.converted], ['Conversion rate', `${r.rate}%`]].map(([k, v]) => <div className="panel stat" key={k}><span className="muted">{k}</span><strong>{v}</strong></div>)}
          </div>
          {r.total === 0 ? <p className="muted">No leads in this date range.</p> : (
            <>
              <div className="grid2">
                <div className="panel"><h3>Leads by month</h3><Chart data={r.byMonth} color="#14636b" /></div>
                <div className="panel"><h3>Leads by status</h3><Chart data={r.byStatus} color="#c98a1b" /></div>
              </div>
              <div className="panel"><h3>Campaign performance</h3>
                <div className="scroll"><table><thead><tr><th>Campaign</th><th>Leads</th><th>Converted</th><th>Conversion</th></tr></thead><tbody>
                  {r.byCampaign.map((c) => <tr key={c.name}><td>{c.name}</td><td>{c.total}</td><td>{c.converted}</td><td>{c.rate}%</td></tr>)}
                </tbody></table></div>
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}
