import { createClient } from "@supabase/supabase-js";
import { env } from "./env";

/**
 * Service-role client — full DB & Storage access, bypasses RLS.
 * NEVER expose this key or this client to the frontend.
 * Used only inside backend services.
 */
export const supabaseAdmin = createClient(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
});

/**
 * Anon client — used only to verify a candidate/admin's JWT (access token)
 * that the frontend sends us. Never used for privileged queries.
 */
export const supabaseAnon = createClient(env.SUPABASE_URL, env.SUPABASE_ANON_KEY, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
});
