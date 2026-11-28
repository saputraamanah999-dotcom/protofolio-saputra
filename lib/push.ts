import webpush from "web-push";
import { createAdminClient } from "@/lib/supabase/admin";

let configured = false;

function setup(): boolean {
  if (configured) return true;
  const pub = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
  const priv = process.env.VAPID_PRIVATE_KEY;
  if (!pub || !priv) return false;
  webpush.setVapidDetails(
    process.env.VAPID_SUBJECT ?? "mailto:admin@example.com",
    pub,
    priv
  );
  configured = true;
  return true;
}

interface PushOpts {
  title: string;
  body: string;
  url: string;
  tag: string;
  type: "message" | "guestbook";
}

/** Kirim push ke semua perangkat admin — hormati preferensi + jam tenang (WITA). */
export async function sendPushToAdmins(opts: PushOpts): Promise<void> {
  try {
    if (!setup()) return;
    const admin = createAdminClient();

    const { data: prefs } = await admin
      .from("notification_prefs")
      .select("*")
      .eq("id", "main")
      .single();
    const p = (prefs ?? {}) as Record<string, unknown>;

    const enabled = opts.type === "message" ? p.push_on_message : p.push_on_guestbook;
    if (enabled === false) return;

    // Jam tenang (Asia/Makassar = WITA)
    if (p.dnd_enabled) {
      const now = new Date(new Date().toLocaleString("en-US", { timeZone: "Asia/Makassar" }));
      const hhmm = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
      const start = (p.dnd_start as string) ?? "22:00";
      const end = (p.dnd_end as string) ?? "07:00";
      const inDnd = start <= end
        ? hhmm >= start && hhmm < end
        : hhmm >= start || hhmm < end;
      if (inDnd) return;
    }

    const { data: subs } = await admin
      .from("push_subscriptions")
      .select("endpoint, p256dh, auth_key")
      .is("deleted_at", null);
    const list = (subs ?? []) as { endpoint: string; p256dh: string; auth_key: string }[];
    if (list.length === 0) return;

    const payload = JSON.stringify({
      title: opts.title,
      body: opts.body.slice(0, 180),
      url: opts.url,
      tag: opts.tag,
    });

    await Promise.all(
      list.map(async (s) => {
        try {
          await webpush.sendNotification(
            { endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth_key } },
            payload
          );
        } catch (e: unknown) {
          // Subscription basi (410/404) → soft delete agar tidak dicoba lagi
          const code = (e as { statusCode?: number })?.statusCode;
          if (code === 410 || code === 404) {
            await admin
              .from("push_subscriptions")
              .update({ deleted_at: new Date().toISOString() })
              .eq("endpoint", s.endpoint);
          }
        }
      })
    );
  } catch {
    /* push gagal tidak boleh menggagalkan request utama */
  }
}
