import { supabase } from '../lib/supabaseClient';
import { handleSupabaseError } from '../utils/errorHandler';

export const reportService = {
  async getReports() {
    if (!supabase) return { data: [], error: null };
    const { data, error } = await supabase.from('seo_reports').select('*');
    if (error) return { data: null, error: handleSupabaseError(error) };
    return { data, error: null };
  },
  async createReport(data: any) {
    if (!supabase) return { error: "Supabase not configured." };
    const { error } = await supabase.from('seo_reports').insert(data);
    if (error) return { error: handleSupabaseError(error) };
    return { error: null };
  }
};
