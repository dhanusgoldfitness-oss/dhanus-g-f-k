import { supabase } from '../lib/supabaseClient';
import { handleSupabaseError } from '../utils/errorHandler';

export const whiteLabelService = {
  async getWhiteLabelSettings() {
    if (!supabase) return { data: null, error: null };
    const { data, error } = await supabase.from('white_label_settings').select('*').single();
    if (error) return { data: null, error: handleSupabaseError(error) };
    return { data, error: null };
  }
};
