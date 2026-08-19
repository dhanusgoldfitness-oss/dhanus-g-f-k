import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.VITE_SUPABASE_URL || "";
const supabaseAnonKey = process.env.VITE_SUPABASE_ANON_KEY || "";

let supabaseAuth: any = null;

const getSupabaseAuth = () => {
    if (!supabaseAuth) {
        const supabaseUrl = process.env.VITE_SUPABASE_URL || "";
        const supabaseAnonKey = process.env.VITE_SUPABASE_ANON_KEY || "";
        if (supabaseUrl && supabaseAnonKey) {
            supabaseAuth = createClient(supabaseUrl, supabaseAnonKey);
        }
    }
    return supabaseAuth;
};

export const getUserFromRequest = async (req: any) => {
    const authHeader = req.headers.authorization;
    if (!authHeader) return null;

    const token = authHeader.replace('Bearer ', '');
    if (!token || token === 'demo-token') return null;

    try {
        const auth = getSupabaseAuth();
        if (!auth) {
            console.warn('Supabase Auth is not configured. Request denied.');
            return null;
        }
        const { data: { user }, error } = await auth.auth.getUser(token);
        if (error || !user) return null;
        return user;
    } catch (err) {
        console.error('Auth verification error:', err);
        return null;
    }
};

export const requireAuth = async (req: any, res: any, next: any) => {
    const user = await getUserFromRequest(req);
    if (!user) return res.status(401).json({ success: false, error: "Please login to continue." });
    req.user = user; // Attach user to request
    next();
};

export const createApiError = (message: string, statusCode: number = 500) => ({
    success: false,
    error: message,
    statusCode
});
