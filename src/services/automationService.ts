import { supabase } from '../lib/supabaseClient';
import { handleSupabaseError } from '../utils/errorHandler';

export const automationService = {
  async getAutomations() {
    if (!supabase) return { data: [], error: null };
    const { data, error } = await supabase.from('automations').select('*');
    if (error) return { data: null, error: handleSupabaseError(error) };
    return { data, error: null };
  }
};
