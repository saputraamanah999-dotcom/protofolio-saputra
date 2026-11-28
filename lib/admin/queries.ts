import { createClient } from "@/lib/supabase/server";

export interface Badges {
  unreadMessages: number;
  pendingGuestbook: number;
  unreadNotifications: number;
}

export async function getInboxBadges(): Promise<Badges> {
  try {
    const supabase = await createClient();
    const [m, g, n] = await Promise.all([
      supabase.from("messages").select("id", { count: "exact", head: true }).eq("is_read", false).is("deleted_at", null),
      supabase.from("guestbook").select("id", { count: "exact", head: true }).eq("is_published", false).is("deleted_at", null),
      supabase.from("notifications").select("id", { count: "exact", head: true }).eq("is_read", false).is("deleted_at", null),
    ]);
    return {
      unreadMessages: m.count ?? 0,
      pendingGuestbook: g.count ?? 0,
      unreadNotifications: n.count ?? 0,
    };
  } catch {
    return { unreadMessages: 0, pendingGuestbook: 0, unreadNotifications: 0 };
  }
}

export interface DashboardData {
  todayViews: number;
  totalViews: number;
  onlineNow: number;
  unreadMessages: number;
  pendingGuestbook: number;
  cvDownloads: number;
  projectClicks: number;
  available: boolean;
  traffic: { date: string; views: number }[];
  devices: { name: string; value: number }[];
  countries: { name: string; value: number }[];
  topPages: { path: string; views: number }[];
  hours: { hour: string; views: number }[];
  referrers: { name: string; value: number }[];
  feed: { id: string; kind: string; title: string; body: string; time: string; link: string }[];
}

const EMPTY: DashboardData = {
  todayViews: 0, totalViews: 0, onlineNow: 0, unreadMessages: 0,
  pendingGuestbook: 0, cvDownloads: 0, projectClicks: 0, available: true,
  traffic: [], devices: [], countries: [], topPages: [], hours: [], referrers: [], feed: [],
};

export async function getDashboard(days = 30): Promise<DashboardData> {
  try {
    const supabase = await createClient();
    const since = new Date(Date.now() - days * 86400000).toISOString();

    const [viewsRes, clicksRes, sessionsRes, profileRes, badges, notifRes, msgRes, gbRes] = await Promise.all([
      supabase.from("page_views").select("path, referrer, device, country, created_at").gte("created_at", since).order("created_at", { ascending: false }).limit(5000),
      supabase.from("click_events").select("event_name").gte("created_at", since).limit(2000),
      supabase.from("visitor_sessions").select("last_seen_at").gt("last_seen_at", new Date(Date.now() - 5 * 60000).toISOString()).limit(100),
      supabase.from("profiles").select("resume_downloads, available_for_work").eq("slug", "eddi-saputra").single(),
      getInboxBadges(),
      supabase.from("notifications").select("id, type, title, body, link, created_at").is("deleted_at", null).order("created_at", { ascending: false }).limit(8),
      supabase.from("messages").select("id, name, subject, created_at").is("deleted_at", null).order("created_at", { ascending: false }).limit(5),
      supabase.from("guestbook").select("id, name, message, created_at").is("deleted_at", null).order("created_at", { ascending: false }).limit(5),
    ]);

    const views = viewsRes.data ?? [];
    const today = new Date().toISOString().slice(0, 10);

    // Total views sepanjang waktu (count)
    const { count: totalViews } = await supabase.from("page_views").select("id", { count: "exact", head: true });

    // Agregasi
    const byDay = new Map<string, number>();
    for (let i = days - 1; i >= 0; i--) {
      byDay.set(new Date(Date.now() - i * 86400000).toISOString().slice(0, 10), 0);
    }
    const devices = new Map<string, number>();
    const countries = new Map<string, number>();
    const pages = new Map<string, number>();
    const hours = new Map<string, number>();
    const refs = new Map<string, number>();
    for (const v of views) {
      const d = (v.created_at as string).slice(0, 10);
      byDay.set(d, (byDay.get(d) ?? 0) + 1);
      devices.set((v.device as string) || "unknown", (devices.get((v.device as string) || "unknown") ?? 0) + 1);
      if (v.country) countries.set(v.country as string, (countries.get(v.country as string) ?? 0) + 1);
      pages.set(v.path as string, (pages.get(v.path as string) ?? 0) + 1);
      const h = `${new Date(v.created_at as string).getHours().toString().padStart(2, "0")}:00`;
      hours.set(h, (hours.get(h) ?? 0) + 1);
      const r = v.referrer ? new URL(v.referrer as string).hostname.replace(/^www\./, "") : "langsung";
      refs.set(r, (refs.get(r) ?? 0) + 1);
    }

    const feed: DashboardData["feed"] = [
      ...(notifRes.data ?? []).map((n) => ({
        id: `n-${n.id}`, kind: n.type as string, title: n.title as string,
        body: (n.body as string) || "", time: n.created_at as string, link: (n.link as string) || "/admin",
      })),
      ...(msgRes.data ?? []).map((m) => ({
        id: `m-${m.id}`, kind: "message", title: `Pesan: ${m.name}`,
        body: (m.subject as string) || "", time: m.created_at as string, link: "/admin/messages",
      })),
      ...(gbRes.data ?? []).map((g) => ({
        id: `g-${g.id}`, kind: "guestbook", title: `Guestbook: ${g.name}`,
        body: ((g.message as string) || "").slice(0, 80), time: g.created_at as string, link: "/admin/guestbook",
      })),
    ].sort((a, b) => b.time.localeCompare(a.time)).slice(0, 10);

    const top = (m: Map<string, number>, n: number, label: "name" | "path" = "name") =>
      [...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, n)
        .map(([k, v]) => (label === "name" ? { name: k, value: v } : { path: k, views: v }));

    return {
      todayViews: views.filter((v) => (v.created_at as string).startsWith(today)).length,
      totalViews: totalViews ?? views.length,
      onlineNow: (sessionsRes.data ?? []).length,
      unreadMessages: badges.unreadMessages,
      pendingGuestbook: badges.pendingGuestbook,
      cvDownloads: (profileRes.data?.resume_downloads as number) ?? 0,
      projectClicks: (clicksRes.data ?? []).filter((c) => (c.event_name as string).startsWith("project")).length,
      available: (profileRes.data?.available_for_work as boolean) ?? true,
      traffic: [...byDay.entries()].map(([date, v]) => ({ date: date.slice(5), views: v })),
      devices: top(devices, 5) as DashboardData["devices"],
      countries: top(countries, 6) as DashboardData["countries"],
      topPages: top(pages, 6, "path") as DashboardData["topPages"],
      hours: [...hours.entries()].sort((a, b) => a[0].localeCompare(b[0])).map(([hour, v]) => ({ hour, views: v })),
      referrers: top(refs, 5) as DashboardData["referrers"],
      feed,
    };
  } catch {
    return EMPTY;
  }
}
