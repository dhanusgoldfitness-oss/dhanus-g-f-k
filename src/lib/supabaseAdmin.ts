import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.VITE_SUPABASE_URL || 'https://pbnwgciqunhdfjahsrah.supabase.co';
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

const isValidUrl = (url: string) => {
  return typeof url === 'string' && (url.startsWith('http://') || url.startsWith('https://'));
};

if (!isValidUrl(supabaseUrl) || !supabaseServiceRoleKey) {
  console.error("Supabase Admin NOT configured properly.");
}

export const supabaseAdmin = (isValidUrl(supabaseUrl) && supabaseServiceRoleKey)
  ? createClient(supabaseUrl, supabaseServiceRoleKey)
  : null as any;
