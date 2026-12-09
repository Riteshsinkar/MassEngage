import { supabase } from './supabase';

export async function fetchDashboardData() {
  const [leads, campaigns, activities] = await Promise.all([
    supabase.from('leads').select('id, first_name, last_name, company, status, created_at, campaign_id').order('created_at', { ascending: false }).limit(1000),
    supabase.from('campaigns').select('id, name, type, status'),
    supabase.from('activities').select('id, type, description, activity_date, leads(first_name, last_name)').order('activity_date', { ascending: false }).limit(6),
  ]);
  const error = leads.error || campaigns.error || activities.error;
  if (error) throw error;
  return { leads: leads.data, campaigns: campaigns.data, activities: activities.data };
}

export async function fetchProfile(userId) {
  const { data } = await supabase.from('profiles').select('full_name').eq('id', userId).maybeSingle();
  return data;
}
