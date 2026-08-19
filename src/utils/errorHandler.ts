export const handleSupabaseError = (error: any) => {
  console.error("Supabase Error:", error);
  if (!error) return "An unknown error occurred.";
  
  if (error.code === 'PGRST116') return "Data not found.";
  if (error.code === '42501') return "You do not have permission to access this data.";
  if (error.message && error.message.includes('fetch')) return "Network error. Please try again.";
  
  return "Could not process request. Please retry.";
};
