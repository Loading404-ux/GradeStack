import { useMemo } from 'react';
import { useAuth } from '@clerk/react';
import {
  createClerkSupabaseClient,
  isSupabaseConfigured,
} from '../lib/supabase';

/**
 * Returns a memoized Supabase client authenticated with the active Clerk
 * session JWT (native Clerk Third-Party Auth via `getToken()`).
 * Returns null while Clerk is loading, signed out, or Supabase env vars are missing.
 */
export function useSupabase() {
  const { getToken, isLoaded, isSignedIn, userId } = useAuth();

  const client = useMemo(() => {
    if (!isSupabaseConfigured || !isLoaded || !isSignedIn) {
      return null;
    }
    return createClerkSupabaseClient(() => getToken());
  }, [getToken, isLoaded, isSignedIn]);

  return {
    supabase: client,
    isReady: Boolean(client),
    isLoaded,
    isSignedIn: Boolean(isSignedIn),
    clerkUserId: userId ?? null,
  };
}
