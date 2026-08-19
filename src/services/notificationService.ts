import { supabase } from '../lib/supabaseClient';
import { handleSupabaseError } from '../utils/errorHandler';

export const notificationService = {
  async getNotifications() {
    if (!supabase) return { data: [], error: null };
    const { data, error } = await supabase.from('notifications').select('*');
    if (error) return { data: null, error: handleSupabaseError(error) };
    return { data, error: null };
  }
};
