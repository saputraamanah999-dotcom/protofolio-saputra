import { createClient } from "@/lib/supabase/server";
import { InboxClient } from "./inbox-client";
import type { Message } from "@/lib/fields";

export const metadata = { title: "Pesan — Admin" };
export const dynamic = "force-dynamic";

export default async function MessagesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; filter?: string }>;
}) {
  const sp = await searchParams;
  let messages: Message[] = [];
  try {
    const supabase = await createClient();
    const { data } = await supabase
      .from("messages")
      .select("*")
      .is("deleted_at", null)
      .order("created_at", { ascending: false })
      .limit(200);
    messages = (data ?? []) as Message[];
  } catch {}

  return <InboxClient initial={messages} query={sp.q ?? ""} filter={sp.filter ?? "all"} />;
}
