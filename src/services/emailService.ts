import { supabase } from '../lib/supabaseClient';
import { handleSupabaseError } from '../utils/errorHandler';

export const emailService = {
  async getEmailSettings() {
    if (!supabase) return { data: null, error: null };
    const { data, error } = await supabase.from('email_settings').select('*').single();
    if (error) return { data: null, error: handleSupabaseError(error) };
    return { data, error: null };
  }
};
