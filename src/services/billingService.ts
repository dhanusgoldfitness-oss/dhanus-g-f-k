import { supabase } from '../lib/supabaseClient';
import { handleSupabaseError } from '../utils/errorHandler';

export const billingService = {
  async getInvoices() {
    if (!supabase) return { data: [], error: null };
    const { data, error } = await supabase.from('invoices').select('*');
    if (error) return { data: null, error: handleSupabaseError(error) };
    return { data, error: null };
  }
};
