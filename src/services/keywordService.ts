import { supabase } from '../lib/supabaseClient';
import { handleSupabaseError } from '../utils/errorHandler';

export const keywordService = {
  async getKeywords() {
    if (!supabase) return { data: [], error: null };
    const { data, error } = await supabase.from('keywords').select('*');
    if (error) return { data: null, error: handleSupabaseError(error) };
    return { data, error: null };
  },
  async createKeyword(data: any) {
    if (!supabase) return { error: "Supabase not configured." };
    const { error } = await supabase.from('keywords').insert(data);
    if (error) return { error: handleSupabaseError(error) };
    return { error: null };
  }
};
