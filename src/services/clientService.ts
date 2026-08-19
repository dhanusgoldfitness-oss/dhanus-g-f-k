import { supabase } from '../lib/supabaseClient';
import { handleSupabaseError } from '../utils/errorHandler';
import { demoClients } from '../data/demoData';
import { profileService } from './profileService';

export const clientService = {
  async getClients() {
    if (!supabase) return { data: demoClients, error: null };
    
    const { data: profile, error: profileError } = await profileService.getMyProfile();
    if (profileError || !profile?.agency_id) return { data: [], error: null };

    const { data, error } = await supabase
        .from('clients')
        .select('*')
        .eq('agency_id', profile.agency_id)
        .order('created_at', { ascending: false });
        
    if (error) return { data: null, error: handleSupabaseError(error) };
    return { data, error: null };
  },

  async createClient(data: any) {
    if (!supabase) return { error: "Supabase is not configured." };
    
    const { data: profile, error: profileError } = await profileService.getMyProfile();
    if (profileError || !profile?.agency_id) return { error: "Agency setup is incomplete." };

    const { data: result, error } = await supabase
        .from('clients')
        .insert({ ...data, agency_id: profile.agency_id })
        .select()
        .single();
        
    if (error) return { error: handleSupabaseError(error) };
    return { data: result, error: null };
  }
};
