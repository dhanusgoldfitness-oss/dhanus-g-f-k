import { supabase } from '../lib/supabaseClient';
import { handleSupabaseError } from '../utils/errorHandler';

export const marketplaceService = {
  async getAddons() {
    if (!supabase) return { data: [], error: null };
    const { data, error } = await supabase.from('marketplace_addons').select('*');
    if (error) return { data: null, error: handleSupabaseError(error) };
    return { data, error: null };
  }
};
