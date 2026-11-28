import { createClient as createJsClient } from "@supabase/supabase-js";
import type { Database } from "./database.types";

/**
 * Service-role client — SERVER ONLY. Melewati RLS.
 * Jangan pernah diimpor dari Client Component.
 */
export function createAdminClient() {
  if (typeof window !== "undefined") {
    throw new Error("createAdminClient hanya boleh dipakai di server.");
  }
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("Supabase service-role belum dikonfigurasi.");
  return createJsClient<Database>(url, key, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}
