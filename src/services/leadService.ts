import { supabase } from '../lib/supabaseClient';
import { handleSupabaseError } from '../utils/errorHandler';

export const leadService = {
  async getLeads() {
    if (!supabase) return { data: [], error: null };
    const { data, error } = await supabase.from('leads').select('*');
    if (error) return { data: null, error: handleSupabaseError(error) };
    return { data, error: null };
  },
  async createLead(data: any) {
    if (!supabase) return { error: "Supabase not configured." };
    const { error } = await supabase.from('leads').insert(data);
    if (error) return { error: handleSupabaseError(error) };
    return { error: null };
  }
};
