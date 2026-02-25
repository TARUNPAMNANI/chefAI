import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

const isConfigured = supabaseUrl.startsWith('http') && supabaseAnonKey.length > 0;

if (!isConfigured && typeof window !== 'undefined') {
    console.warn(
        '⚠️ Supabase not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.local'
    );
}

// Create a real client if configured, otherwise a dummy that won't crash
export const supabase = isConfigured
    ? createClient(supabaseUrl, supabaseAnonKey)
    : null;

export { isConfigured };
