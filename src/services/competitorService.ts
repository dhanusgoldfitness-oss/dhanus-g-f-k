import { supabase } from '../lib/supabaseClient';
import { handleSupabaseError } from '../utils/errorHandler';

export const competitorService = {
  async getCompetitors() {
    if (!supabase) return { data: [], error: null };
    const { data, error } = await supabase.from('competitors').select('*');
    if (error) return { data: null, error: handleSupabaseError(error) };
    return { data, error: null };
  },
  async createCompetitor(data: any) {
    if (!supabase) return { error: "Supabase not configured." };
    const { error } = await supabase.from('competitors').insert(data);
    if (error) return { error: handleSupabaseError(error) };
    return { error: null };
  }
};
