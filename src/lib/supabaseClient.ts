import { createClient } from '@supabase/supabase-js';

const supabaseUrl = (typeof import.meta !== 'undefined' && import.meta.env?.VITE_SUPABASE_URL) || 
                    (typeof process !== 'undefined' && process.env?.VITE_SUPABASE_URL) || 
                    'https://pbnwgciqunhdfjahsrah.supabase.co';

const supabasePublishableKey = (typeof import.meta !== 'undefined' && import.meta.env?.VITE_SUPABASE_ANON_KEY) || 
                               (typeof process !== 'undefined' && process.env?.VITE_SUPABASE_ANON_KEY) || 
                               'sb_publishable_4coeuXqrmmRMtwTfUpwQnw_x3tSf7nc';

export const isSupabaseConfigured =
  Boolean(supabaseUrl) &&
  Boolean(supabasePublishableKey) &&
  supabasePublishableKey !== 'PASTE_SUPABASE_PUBLISHABLE_KEY_HERE' &&
  supabasePublishableKey !== '';

export const supabase = createClient(
  supabaseUrl,
  isSupabaseConfigured ? supabasePublishableKey : 'placeholder-key',
  {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    },
  }
);
