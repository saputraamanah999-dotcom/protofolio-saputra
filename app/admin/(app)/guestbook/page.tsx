import { createClient } from "@/lib/supabase/server";
import { GuestbookMod } from "./mod-client";
import type { GuestbookEntry } from "@/lib/fields";

export const metadata = { title: "Guestbook — Admin" };
export const dynamic = "force-dynamic";

export default async function GuestbookPage() {
  let entries: GuestbookEntry[] = [];
  try {
    const supabase = await createClient();
    const { data } = await supabase
      .from("guestbook")
      .select("*")
      .is("deleted_at", null)
      .order("created_at", { ascending: false })
      .limit(200);
    entries = (data ?? []) as GuestbookEntry[];
  } catch {}
  return <GuestbookMod initial={entries} />;
}
