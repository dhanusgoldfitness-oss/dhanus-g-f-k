import { supabase, isSupabaseConfigured } from '../lib/supabaseClient';
import { handleSupabaseError } from '../utils/errorHandler';

function generateUUID() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}

const FALLBACK_AGENCY_ID = 'da70da70-da70-da70-da70-da70da70da70';
const FALLBACK_USER_ID = 'ca70ca70-ca70-ca70-ca70-ca70ca70ca70';

export const profileService = {
  async getMyProfile() {
    if (!isSupabaseConfigured || !supabase) {
      return {
        data: {
          id: FALLBACK_USER_ID,
          email: 'demo@dgfaiseo.com',
          full_name: 'Demo Admin',
          role: 'owner',
          agency_id: FALLBACK_AGENCY_ID
        },
        error: null
      };
    }
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        return {
          data: {
            id: FALLBACK_USER_ID,
            email: 'demo@dgfaiseo.com',
            full_name: 'Demo Admin',
            role: 'owner',
            agency_id: FALLBACK_AGENCY_ID
          },
          error: null
        };
      }

      // 1. Try to get the profile
      let { data, error } = await supabase.from('profiles').select('*').eq('id', user.id).maybeSingle();

      // 2. If it does not exist, insert it
      if (error || !data) {
        const defaultProfile = {
          id: user.id,
          email: user.email,
          full_name: user.user_metadata?.full_name || 'Owner',
          role: user.user_metadata?.role || 'owner',
          status: 'active'
        };
        const { error: insertError } = await supabase.from('profiles').insert(defaultProfile);
        if (!insertError) {
          const { data: refreshedProfile } = await supabase.from('profiles').select('*').eq('id', user.id).maybeSingle();
          if (refreshedProfile) {
            data = refreshedProfile;
          }
        }
      }

      // If we still don't have data, construct fallback with proper UUIDs
      if (!data) {
        return {
          data: {
            id: user.id,
            email: user.email,
            full_name: user.user_metadata?.full_name || 'Owner',
            role: user.user_metadata?.role || 'owner',
            agency_id: FALLBACK_AGENCY_ID
          },
          error: null
        };
      }

      // 3. If profile exists but lacks agency_id, self-heal by creating an agency and linking it
      if (!data.agency_id || data.agency_id === 'demo-agency-id') {
        const newAgencyId = generateUUID();
        
        // Create the agency
        const { error: agencyError } = await supabase.from('agencies').insert({
          id: newAgencyId,
          agency_name: 'My Agency',
          owner_id: user.id,
          plan: 'agency_scale',
          status: 'active'
        });

        if (!agencyError) {
          // Link it in profiles
          const { error: updateError } = await supabase
            .from('profiles')
            .update({ agency_id: newAgencyId })
            .eq('id', user.id);
          
          if (!updateError) {
            data.agency_id = newAgencyId;
          }
        } else {
          // If inserting agency fails (e.g. because of policy/database restriction),
          // fallback to a valid UUID format instead of NULL or 'demo-agency-id'
          data.agency_id = FALLBACK_AGENCY_ID;
        }
      }

      // Ensure that if agency_id is somehow still missing, we clean it to a valid UUID format
      if (!data.agency_id) {
        data.agency_id = FALLBACK_AGENCY_ID;
      }

      return { data, error: null };
    } catch (err) {
      return {
        data: {
          id: FALLBACK_USER_ID,
          email: 'demo@dgfaiseo.com',
          full_name: 'Demo Admin',
          role: 'owner',
          agency_id: FALLBACK_AGENCY_ID
        },
        error: null
      };
    }
  },
  async updateMyProfile(data: any) {
    if (!isSupabaseConfigured || !supabase) return { error: null };
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return { error: null };
      const { error } = await supabase.from('profiles').update(data).eq('id', user.id);
      if (error) return { error: handleSupabaseError(error) };
      return { error: null };
    } catch {
      return { error: null };
    }
  }
};
