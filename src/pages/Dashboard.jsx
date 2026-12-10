import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import CountUp from '../components/common/CountUp';
import { DashboardSkeleton } from '../components/common/Skeleton';
import { fetchDashboardData } from '../services/dashboardService';

const STATUSES = ['New', 'Contacted', 'Qualified', 'Proposal', 'Converted', 'Lost'];
const fmt = (d) => new Date(d).toLocaleDateString();

function monthly(leads) {
  const now = new Date();
  const months = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - 5 + i, 1);
    return { key: `${d.getFullYear()}-${d.getMonth()}`, label: d.toLocaleString('default', { month: 'short' }), leads: 0 };
  });
  leads.forEach((l) => {
    const d = new Date(l.created_at);
    const m = months.find((x) => x.key === `${d.getFullYear()}-${d.getMonth()}`);
    if (m) m.leads += 1;
  });
  return months;
}

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => { fetchDashboardData().then(setData).catch((e) => setError(e.message)); }, []);

  const stats = useMemo(() => {
    if (!data) return null;
    const { leads, campaigns } = data;
    const count = (s) => leads.filter((l) => l.status === s).length;
    const byCampaign = campaigns.map((c) => {
      const mine = leads.filter((l) => l.campaign_id === c.id);
      const converted = mine.filter((l) => l.status === 'Converted').length;
      return { name: c.name, type: c.type, total: mine.length, converted, rate: mine.length ? Math.round((converted / mine.length) * 100) : 0 };
    });
    return {
      cards: [['Total leads', leads.length], ['New', count('New')], ['Contacted', count('Contacted')], ['Qualified', count('Qualified')], ['Converted', count('Converted')]],
      growth: monthly(leads),
      byStatus: STATUSES.map((s) => ({ name: s, leads: count(s) })),
      byCampaign,
      names: Object.fromEntries(campaigns.map((c) => [c.id, c.name])),
    };
  }, [data]);

  if (error) return <p className="error" role="alert">Could not load the dashboard: {error}</p>;
  if (!data) return <DashboardSkeleton />;

  const empty = data.leads.length === 0;
  return (
    <div className="stack">
      {empty && <p className="notice">No leads yet. They will appear here once you add some in the Leads page (next phase).</p>}
      <div className="cards">
        {stats.cards.map(([label, value], i) => <div className={`panel stat s${i}`} key={label}><span className="muted">{label}</span><strong><CountUp value={value} /></strong></div>)}
      </div>
      <div className="grid2">
        <div className="panel"><h3>Lead growth (6 months)</h3>
          <ResponsiveContainer width="100%" height={240}><LineChart data={stats.growth}><CartesianGrid stroke="#e6ebf0" /><XAxis dataKey="label" /><YAxis allowDecimals={false} /><Tooltip /><Line dataKey="leads" stroke="#14636b" strokeWidth={2} /></LineChart></ResponsiveContainer></div>
        <div className="panel"><h3>Leads by status</h3>
          <ResponsiveContainer width="100%" height={240}><BarChart data={stats.byStatus}><CartesianGrid stroke="#e6ebf0" /><XAxis dataKey="name" /><YAxis allowDecimals={false} /><Tooltip /><Bar dataKey="leads" fill="#14636b" radius={[4, 4, 0, 0]} /></BarChart></ResponsiveContainer></div>
      </div>
      <div className="panel"><h3>Leads by campaign</h3>
        {stats.byCampaign.length === 0 ? <p className="muted">No campaigns yet.</p> :
          <ResponsiveContainer width="100%" height={240}><BarChart data={stats.byCampaign}><CartesianGrid stroke="#e6ebf0" /><XAxis dataKey="name" /><YAxis allowDecimals={false} /><Tooltip /><Bar dataKey="total" name="Leads" fill="#c98a1b" radius={[4, 4, 0, 0]} /></BarChart></ResponsiveContainer>}</div>
      <div className="grid2">
        <div className="panel"><h3>Recent leads</h3>
          {empty ? <p className="muted">Nothing to show.</p> : <div className="scroll"><table><thead><tr><th>Name</th><th>Company</th><th>Campaign</th><th>Status</th><th>Created</th></tr></thead><tbody>
            {data.leads.slice(0, 6).map((l) => <tr key={l.id}><td><Link to={`/leads/${l.id}`}>{l.first_name} {l.last_name}</Link></td><td>{l.company || '-'}</td><td>{stats.names[l.campaign_id] || '-'}</td><td><span className={`badge ${l.status}`}>{l.status}</span></td><td>{fmt(l.created_at)}</td></tr>)}
          </tbody></table></div>}</div>
        <div className="panel"><h3>Recent activities</h3>
          {data.activities.length === 0 ? <p className="muted">No activities yet.</p> : <ul className="timeline">
            {data.activities.map((a) => <li key={a.id}><strong>{a.type}</strong> with {a.leads?.first_name} {a.leads?.last_name}<br /><span className="muted">{a.description} - {fmt(a.activity_date)}</span></li>)}
          </ul>}</div>
      </div>
      <div className="panel"><h3>Campaign performance</h3>
        {stats.byCampaign.length === 0 ? <p className="muted">No campaigns yet.</p> : <div className="scroll"><table><thead><tr><th>Campaign</th><th>Type</th><th>Leads</th><th>Converted</th><th>Conversion</th></tr></thead><tbody>
          {stats.byCampaign.map((c) => <tr key={c.name}><td>{c.name}</td><td>{c.type}</td><td>{c.total}</td><td>{c.converted}</td><td>{c.rate}%</td></tr>)}
        </tbody></table></div>}</div>
    </div>
  );
}
