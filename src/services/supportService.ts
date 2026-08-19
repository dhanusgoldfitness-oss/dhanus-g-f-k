import { supabase } from '../lib/supabaseClient';
import { handleSupabaseError } from '../utils/errorHandler';

export const supportService = {
  async getSupportTickets() {
    if (!supabase) return { data: [], error: null };
    const { data, error } = await supabase.from('support_tickets').select('*');
    if (error) return { data: null, error: handleSupabaseError(error) };
    return { data, error: null };
  }
};
