import { supabase } from '../lib/supabaseClient';
import { handleSupabaseError } from '../utils/errorHandler';
import { profileService } from './profileService';

export const seoScanService = {
  async getSeoScans() {
    const { data: profile, error: profileError } = await profileService.getMyProfile();
    if (profileError || !profile?.agency_id) return { data: [], error: null };
    
    const { data, error } = await supabase
        .from('seo_scans')
        .select('*')
        .eq('agency_id', profile.agency_id)
        .order('created_at', { ascending: false });
        
    if (error) return { data: null, error: handleSupabaseError(error) };
    return { data, error: null };
  },
  async createSeoScan(data: any) {
    const { data: profile, error: profileError } = await profileService.getMyProfile();
    if (profileError || !profile?.agency_id) return { error: "Agency setup is incomplete." };
    
    const { data: result, error } = await supabase
        .from('seo_scans')
        .insert({ ...data, agency_id: profile.agency_id })
        .select()
        .single();
        
    if (error) return { error: handleSupabaseError(error) };
    return { data: result, error: null };
  }
};
