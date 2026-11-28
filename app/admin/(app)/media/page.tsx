import { createClient } from "@/lib/supabase/server";
import { MediaClient } from "./media-client";
import type { MediaItem } from "@/lib/fields";

export const metadata = { title: "Media — Admin" };
export const dynamic = "force-dynamic";

export default async function MediaPage() {
  let items: MediaItem[] = [];
  try {
    const supabase = await createClient();
    const { data } = await supabase
      .from("media_library")
      .select("*")
      .is("deleted_at", null)
      .order("created_at", { ascending: false })
      .limit(300);
    items = (data ?? []) as MediaItem[];
  } catch {}
  return <MediaClient initial={items} />;
}
