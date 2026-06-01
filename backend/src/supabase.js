import { createClient } from '@supabase/supabase-js';

const url = process.env.SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !serviceRoleKey) {
  console.warn(
    '[supabase] SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY not set — DB queries will fail until configured.'
  );
}

// Service-role client. NEVER expose this key to the frontend.
export const supabase = createClient(url || 'http://localhost', serviceRoleKey || 'missing', {
  auth: { persistSession: false, autoRefreshToken: false },
});
