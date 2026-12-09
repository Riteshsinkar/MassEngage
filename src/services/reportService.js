import { supabase } from './supabase';

export async function fetchReportLeads(from, to) {
  let query = supabase.from('leads').select('created_at, status, campaign_id, campaigns(name)').limit(5000);
  if (from) query = query.gte('created_at', new Date(`${from}T00:00:00`).toISOString());
  if (to) query = query.lte('created_at', new Date(`${to}T23:59:59.999`).toISOString());
  const { data, error } = await query;
  if (error) throw error;
  return data;
}

export function buildReport(leads) {
  const month = {}, status = {}, camp = {};
  leads.forEach((l) => {
    const m = l.created_at.slice(0, 7);
    month[m] = (month[m] || 0) + 1;
    status[l.status] = (status[l.status] || 0) + 1;
    const name = l.campaigns?.name || 'No campaign';
    camp[name] = camp[name] || { name, total: 0, converted: 0 };
    camp[name].total += 1;
    if (l.status === 'Converted') camp[name].converted += 1;
  });
  const converted = status.Converted || 0;
  return {
    total: leads.length,
    converted,
    rate: leads.length ? Math.round((converted / leads.length) * 1000) / 10 : 0,
    byMonth: Object.keys(month).sort().map((m) => ({ name: m, leads: month[m] })),
    byStatus: ['New', 'Contacted', 'Qualified', 'Proposal', 'Converted', 'Lost'].map((s) => ({ name: s, leads: status[s] || 0 })),
    byCampaign: Object.values(camp).map((c) => ({ ...c, rate: c.total ? Math.round((c.converted / c.total) * 1000) / 10 : 0 })),
  };
}

export function reportToCsv(r) {
  const q = (v) => `"${String(v).replace(/"/g, '""')}"`;
  const section = (title, head, rows) => [q(title), head.map(q).join(','), ...rows.map((row) => row.map(q).join(',')), ''];
  return [
    ...section('Leads by month', ['Month', 'Leads'], r.byMonth.map((x) => [x.name, x.leads])),
    ...section('Leads by status', ['Status', 'Leads'], r.byStatus.map((x) => [x.name, x.leads])),
    ...section('Campaign performance', ['Campaign', 'Leads', 'Converted', 'Conversion %'], r.byCampaign.map((x) => [x.name, x.total, x.converted, x.rate])),
    ...section('Summary', ['Total leads', 'Converted', 'Conversion %'], [[r.total, r.converted, r.rate]]),
  ].join('\r\n');
}
