import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Only initialise when credentials are present so the UI runs without a
// configured Supabase project during frontend development.
export const supabase = url && anonKey ? createClient(url, anonKey) : null;
