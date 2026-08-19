import { supabase } from '../lib/supabaseClient';
import { handleSupabaseError } from '../utils/errorHandler';

export const storageService = {
  async uploadFile(bucket: string, path: string, file: File) {
    if (!supabase) return { error: "Supabase not configured." };
    const { error } = await supabase.storage.from(bucket).upload(path, file);
    if (error) return { error: handleSupabaseError(error) };
    return { error: null };
  }
};
