import { supabase } from '../lib/supabaseClient';
import { handleSupabaseError } from '../utils/errorHandler';

export const teamService = {
  async getTeamMembers() {
    if (!supabase) return { data: [], error: null };
    const { data, error } = await supabase.from('team_members').select('*');
    if (error) return { data: null, error: handleSupabaseError(error) };
    return { data, error: null };
  }
};
