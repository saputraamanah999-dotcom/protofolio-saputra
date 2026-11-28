import { createClient as createJsClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "./database.types";

let cached: SupabaseClient<Database> | null = null;

/**
 * Klien publik tanpa cookies — aman untuk generateStaticParams, ISR prerender,
 * dan semua baca konten publik (tidak butuh sesi auth).
 */
export function createStaticClient(): SupabaseClient<Database> | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anon) return null;
  if (!cached) {
    // Timeout 8 detik: jangan gantung prerender/build bila DB tak terjangkau.
    const fetchWithTimeout: typeof fetch = (input, init) => {
      const ctrl = new AbortController();
      const id = setTimeout(() => ctrl.abort(), 8000);
      return fetch(input, { ...init, signal: ctrl.signal }).finally(() => clearTimeout(id));
    };
    cached = createJsClient<Database>(url, anon, {
      auth: { autoRefreshToken: false, persistSession: false },
      global: { fetch: fetchWithTimeout },
    });
  }
  return cached;
}
