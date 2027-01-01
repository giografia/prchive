import process from "node:process";
import { createClient } from "@supabase/supabase-js";

//new client for every request so two people never share a login
export function createSupabase() {
  return createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
