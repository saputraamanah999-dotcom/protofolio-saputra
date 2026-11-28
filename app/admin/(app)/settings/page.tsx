import { createClient } from "@/lib/supabase/server";
import { SettingsClient } from "./settings-client";

export const metadata = { title: "Pengaturan — Admin" };
export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  let site: Record<string, unknown> = {};
  let theme: Record<string, unknown> = {};
  let prefs: Record<string, unknown> = {};
  try {
    const supabase = await createClient();
    const [s, t, p] = await Promise.all([
      supabase.from("site_settings").select("*").eq("id", "main").single(),
      supabase.from("theme_settings").select("*").eq("id", "main").single(),
      supabase.from("notification_prefs").select("*").eq("id", "main").single(),
    ]);
    site = (s.data ?? {}) as Record<string, unknown>;
    theme = (t.data ?? {}) as Record<string, unknown>;
    prefs = (p.data ?? {}) as Record<string, unknown>;
  } catch {}
  return <SettingsClient site={site} theme={theme} prefs={prefs} />;
}
