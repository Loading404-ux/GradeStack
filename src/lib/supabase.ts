import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

/**
 * Creates a Supabase client authenticated with a Clerk session JWT.
 * Pass Clerk's `getToken({ template: 'supabase' })` (or native Clerk Third-Party Auth
 * token) so Postgres Row Level Security enforces `auth.jwt() ->> 'sub'`.
 */
export function createClerkSupabaseClient(
  getAccessToken: () => Promise<string | null>,
) {
  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error(
      'Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY. Copy .env.example to .env.local and fill in your Supabase project keys.',
    );
  }

  return createClient(supabaseUrl, supabaseAnonKey, {
    accessToken: async () => (await getAccessToken()) ?? null,
  });
}

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);
