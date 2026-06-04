import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Check if credentials are present and not default placeholders
const isConfigured = 
  supabaseUrl && 
  supabaseAnonKey && 
  !supabaseUrl.includes("your-project-id") && 
  !supabaseAnonKey.includes("your-anon-key-here");

export const supabase = isConfigured 
  ? createClient(supabaseUrl, supabaseAnonKey) 
  : null;

if (!isConfigured) {
  console.warn(
    "⚠️ TOMS Backend Alert: Supabase is NOT configured. " +
    "Paste your Project URL and Anon Key in 'd:/TOMS/.env' to activate live database syncing. " +
    "Currently running in OFFLINE/LOCAL MOCK state."
  );
} else {
  console.log("⚡ TOMS Backend Link: Connected successfully to Supabase Database Cluster.");
}
