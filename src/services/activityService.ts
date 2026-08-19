import { supabase } from '../lib/supabaseClient';
import { handleSupabaseError } from '../utils/errorHandler';

export const activityService = {
  async getActivityLogs() {
    if (!supabase) return { data: [], error: null };
    const { data, error } = await supabase.from('activity_logs').select('*');
    if (error) return { data: null, error: handleSupabaseError(error) };
    return { data, error: null };
  }
};
