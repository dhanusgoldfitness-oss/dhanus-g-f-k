import { supabase } from '../lib/supabaseClient';
import { handleSupabaseError } from '../utils/errorHandler';

export const agencyService = {
  async getMyAgency() {
    if (!supabase) return { data: null, error: "Supabase not configured." };
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { data: null, error: "Not authenticated" };
    const { data: profile } = await supabase.from('profiles').select('agency_id').eq('id', user.id).single();
    
    if (!profile?.agency_id) return { data: null, error: "No agency found" };
    
    const { data, error } = await supabase.from('agencies').select('*').eq('id', profile.agency_id).single();
    if (error) return { data: null, error: handleSupabaseError(error) };
    return { data, error: null };
  }
};
