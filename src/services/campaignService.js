import { supabase } from './supabase';

export const CAMPAIGN_TYPES = ['Google Cloud', 'Email Marketing', 'Social Media', 'Website', 'Other'];
export const CAMPAIGN_STATUSES = ['Planned', 'Active', 'Paused', 'Completed'];

export function withStats(c) {
  const leads = c.leads || [];
  const converted = leads.filter((l) => l.status === 'Converted').length;
  return { ...c, total: leads.length, converted, rate: leads.length ? Math.round((converted / leads.length) * 100) : 0 };
}

export async function listCampaigns() {
  const { data, error } = await supabase.from('campaigns').select('*, leads(status)').order('created_at', { ascending: false });
  if (error) throw error;
  return data.map(withStats);
}

export async function getCampaign(id) {
  const { data, error } = await supabase.from('campaigns').select('*, leads(id, first_name, last_name, email, company, status, created_at)').eq('id', id).maybeSingle();
  if (error) throw error;
  return data && withStats(data);
}

export async function saveCampaign(values, id) {
  const payload = { ...values, description: values.description.trim() || null, start_date: values.start_date || null, end_date: values.end_date || null };
  const query = id ? supabase.from('campaigns').update(payload).eq('id', id) : supabase.from('campaigns').insert(payload);
  const { error } = await query;
  if (error) throw error;
}

export async function deleteCampaign(id) {
  const { error } = await supabase.from('campaigns').delete().eq('id', id);
  if (error) throw error;
}
