import { createClient } from '@supabase/supabase-js';

let supabaseClient: any = null;

export const getSupabase = () => {
  if (!supabaseClient) {
    const supabaseUrl = process.env.VITE_SUPABASE_URL || 'https://pbnwgciqunhdfjahsrah.supabase.co';
    const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.VITE_SUPABASE_ANON_KEY || '';
    
    if (!supabaseKey) {
      console.warn("Backend: Supabase key is missing. Database operations will fail.");
    }
    
    supabaseClient = createClient(supabaseUrl, supabaseKey);
  }
  return supabaseClient;
};

// We keep the export but it will be a getter or we update callers
// For now, let's just make it a proxy or a getter function
export const supabase = new Proxy({}, {
  get: (target, prop) => {
    return (getSupabase() as any)[prop];
  }
}) as any;
