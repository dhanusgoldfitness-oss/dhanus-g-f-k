import { supabase } from '../lib/supabaseClient';
import { handleSupabaseError } from '../utils/errorHandler';

export const authService = {
  async registerUser(data: any) {
    if (!supabase) return { error: "Supabase is not configured. Demo mode is active." };
    const { data: authData, error } = await supabase.auth.signUp({
        email: data.email,
        password: data.password,
        options: { data: { full_name: data.full_name, phone: data.phone, role: data.role } }
    });
    if (error) return { error: handleSupabaseError(error) };
    return { data: authData };
  },
  
  async loginUser(email: string, password: string) {
    if (!supabase) return { error: "Supabase is not configured. Demo mode is active." };
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) return { error: handleSupabaseError(error) };
    return { data };
  },

  async logoutUser() {
    if (!supabase) return;
    await supabase.auth.signOut();
  }
};
