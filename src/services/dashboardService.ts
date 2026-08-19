import { supabase } from '../lib/supabaseClient';
import { profileService } from './profileService';

export const dashboardService = {
  async getDashboardStats() {
    const { data: profile, error: profileError } = await profileService.getMyProfile();
    if (profileError || !profile?.agency_id) return { data: { clients: 0, reports: 0 }, error: null };
    
    // Assuming we have these tables, filter by agency_id
    const { count: clientCount, error: clientError } = await supabase
        .from('clients')
        .select('*', { count: 'exact', head: true })
        .eq('agency_id', profile.agency_id);
    
    return { data: { clients: clientCount || 0 }, error: null };
  }
};
