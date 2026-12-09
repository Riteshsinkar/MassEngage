import { supabase } from './supabase';

export const ACTIVITY_TYPES = ['Call', 'Email', 'Meeting', 'Follow-up', 'Note'];

export async function listLeadActivities(leadId) {
  const { data, error } = await supabase.from('activities').select('id, type, description, activity_date').eq('lead_id', leadId).order('activity_date', { ascending: false });
  if (error) throw error;
  return data;
}

export async function addActivity(leadId, type, description) {
  const { error } = await supabase.from('activities').insert({ lead_id: leadId, type, description: description.trim() });
  if (error) throw error;
}

export async function listActivities(type) {
  let query = supabase.from('activities').select('id, type, description, activity_date, due_at, done, lead_id, leads(first_name, last_name)').order('activity_date', { ascending: false }).limit(300);
  if (type) query = query.eq('type', type);
  const { data, error } = await query;
  if (error) throw error;
  return data;
}

export async function listLeadOptions() {
  const { data, error } = await supabase.from('leads').select('id, first_name, last_name').order('first_name').limit(1000);
  if (error) throw error;
  return data;
}

export async function addActivityAt(leadId, type, description, when, due) {
  const { error } = await supabase.from('activities').insert({ lead_id: leadId, type, description: description.trim(), activity_date: new Date(when).toISOString(), due_at: due ? new Date(due).toISOString() : null });
  if (error) throw error;
}

export async function deleteActivity(id) {
  const { error } = await supabase.from('activities').delete().eq('id', id);
  if (error) throw error;
}

export async function setDone(id, done) {
  const { error } = await supabase.from('activities').update({ done }).eq('id', id);
  if (error) throw error;
}

export async function listDue() {
  const end = new Date();
  end.setHours(23, 59, 59, 999);
  const { data, error } = await supabase.from('activities').select('id, type, description, due_at, lead_id, leads(first_name, last_name)')
    .eq('done', false).not('due_at', 'is', null).lte('due_at', end.toISOString()).order('due_at', { ascending: true }).limit(20);
  if (error) throw error;
  return data;
}
