import { supabase } from './supabase';

export const STATUSES = ['New', 'Contacted', 'Qualified', 'Proposal', 'Converted', 'Lost'];
export const SOURCES = ['Website', 'Email', 'Social Media', 'Google Cloud', 'Referral', 'Event', 'Other'];
export const SORTS = {
  created_desc: ['Newest first', [['created_at', false]]],
  created_asc: ['Oldest first', [['created_at', true]]],
  name_asc: ['Name A-Z', [['last_name', true], ['first_name', true]]],
  name_desc: ['Name Z-A', [['last_name', false], ['first_name', false]]],
};
const COLUMNS = 'id, first_name, last_name, email, phone, company, job_title, country, city, campaign_id, source, assigned_to, status, created_at, updated_at, campaigns(name)';

function applyFilters(query, { search, status, campaign, source }) {
  const term = (search || '').replace(/[,()%*\\]/g, ' ').trim();
  if (term) {
    query = query.or(['first_name', 'last_name', 'email', 'company', 'phone'].map((c) => `${c}.ilike.%${term}%`).join(','));
  }
  if (status) query = query.eq('status', status);
  if (campaign) query = query.eq('campaign_id', campaign);
  if (source) query = query.eq('source', source);
  return query;
}

function applySort(query, sort) {
  return SORTS[sort][1].reduce((q, [col, asc]) => q.order(col, { ascending: asc }), query);
}

export async function listLeads(filters, page, pageSize) {
  const query = applySort(applyFilters(supabase.from('leads').select(COLUMNS, { count: 'exact' }), filters), filters.sort)
    .range(page * pageSize, page * pageSize + pageSize - 1);
  const { data, count, error } = await query;
  if (error) throw error;
  return { rows: data, total: count };
}

export async function listAllLeads(filters) {
  const { data, error } = await applySort(applyFilters(supabase.from('leads').select(COLUMNS), filters), filters.sort).limit(5000);
  if (error) throw error;
  return data;
}

export async function getLead(id) {
  const { data, error } = await supabase.from('leads').select(COLUMNS).eq('id', id).maybeSingle();
  if (error) throw error;
  return data;
}

export async function saveLead(values, id) {
  const payload = Object.fromEntries(Object.entries(values).map(([k, v]) => [k, typeof v === 'string' && v.trim() === '' && !['first_name', 'last_name', 'email'].includes(k) ? null : v]));
  const query = id ? supabase.from('leads').update(payload).eq('id', id) : supabase.from('leads').insert(payload);
  const { error } = await query;
  if (error) throw error;
}

export async function updateStatus(id, status) {
  const { error } = await supabase.from('leads').update({ status }).eq('id', id);
  if (error) throw error;
}

export async function deleteLead(id) {
  const { error } = await supabase.from('leads').delete().eq('id', id);
  if (error) throw error;
}

export async function listCampaignOptions() {
  const { data, error } = await supabase.from('campaigns').select('id, name').order('name');
  if (error) throw error;
  return data;
}

export function leadsToCsv(rows) {
  const cols = ['id', 'first_name', 'last_name', 'email', 'phone', 'company', 'job_title', 'country', 'city', 'campaign', 'source', 'status', 'assigned_to', 'created_at', 'updated_at'];
  const cell = (v) => {
    let s = v == null ? '' : String(v);
    if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`; // blocks spreadsheet formula injection
    return `"${s.replace(/"/g, '""')}"`;
  };
  return [cols.join(','), ...rows.map((r) => cols.map((c) => cell(c === 'campaign' ? r.campaigns?.name : r[c])).join(','))].join('\r\n');
}

export function downloadCsv(text, name) {
  const url = URL.createObjectURL(new Blob(['\ufeff' + text], { type: 'text/csv;charset=utf-8' }));
  const a = Object.assign(document.createElement('a'), { href: url, download: name });
  a.click();
  URL.revokeObjectURL(url);
}

export async function listPipelineLeads() {
  const { data, error } = await supabase.from('leads').select('id, first_name, last_name, company, status, campaign_id, campaigns(name)').order('updated_at', { ascending: false }).limit(1000);
  if (error) throw error;
  return data;
}
