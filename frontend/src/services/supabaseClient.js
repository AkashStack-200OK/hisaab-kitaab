import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://jcqmtivqvcracszbbjcb.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpjcW10aXZxdmNyYWNzemJiamNiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODE5ODMxNDQsImV4cCI6MjA5NzU1OTE0NH0.m00OaCyiRDZykyoDXoKO-DwFJN_1vZ7SOOW9bmLtMyQ';

// Create Supabase client with Clerk JWT integration
// The client will use Clerk's session token as the auth header
export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
    detectSessionInUrl: false,
  },
  global: {
    headers: {},
  },
});

// Set the Clerk JWT token so Supabase RLS can identify the user
// This makes auth.uid() return the Clerk user ID in RLS policies
export function setSupabaseToken(token) {
  // Set the auth token globally for all requests
  supabase.auth.setSession({
    access_token: token,
    refresh_token: '',
  });
}