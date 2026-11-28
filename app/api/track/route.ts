import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { rateLimit, clientIp } from "@/lib/rate-limit";

const viewSchema = z.object({
  path: z.string().max(300),
  referrer: z.string().max(500).nullable().optional(),
  session_id: z.string().max(80),
  device: z.string().max(20).optional(),
  locale: z.string().max(8).optional(),
  event: z.string().max(60).optional(),
  target_id: z.string().max(120).nullable().optional(),
  target_type: z.string().max(40).nullable().optional(),
});

function parseUA(ua: string): { browser: string; os: string } {
  let browser = "other";
  if (/edg/i.test(ua)) browser = "edge";
  else if (/chrome/i.test(ua) && !/chromium/i.test(ua)) browser = "chrome";
  else if (/safari/i.test(ua) && !/chrome/i.test(ua)) browser = "safari";
  else if (/firefox/i.test(ua)) browser = "firefox";
  let os = "other";
  if (/iphone|ipad|ios/i.test(ua)) os = "ios";
  else if (/android/i.test(ua)) os = "android";
  else if (/mac/i.test(ua)) os = "macos";
  else if (/windows/i.test(ua)) os = "windows";
  else if (/linux/i.test(ua)) os = "linux";
  return { browser, os };
}

/** Analitik privat: page view / click event + heartbeat sesi. */
export async function POST(req: Request) {
  try {
    const ip = clientIp(req);
    if (!rateLimit(`track:${ip}`, 120, 60 * 1000)) {
      return NextResponse.json({ ok: false }, { status: 429 });
    }
    const parsed = viewSchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ ok: false }, { status: 400 });
    const b = parsed.data;

    const supabase = await createClient();
    const ua = req.headers.get("user-agent") ?? "";
    const { browser, os } = parseUA(ua);
    const country = req.headers.get("x-vercel-ip-country") ?? req.headers.get("cf-ipcountry") ?? null;
    const city = req.headers.get("x-vercel-ip-city") ?? req.headers.get("cf-ipcity") ?? null;

    if (b.event) {
      await supabase.from("click_events").insert({
        event_name: b.event,
        target_id: b.target_id ?? null,
        target_type: b.target_type ?? null,
        path: b.path,
        session_id: b.session_id,
      });
    } else {
      await supabase.from("page_views").insert({
        path: b.path,
        referrer: b.referrer ?? null,
        session_id: b.session_id,
        device: b.device ?? null,
        browser, os,
        country: country ? decodeURIComponent(country) : null,
        city: city ? decodeURIComponent(city) : null,
        locale: b.locale ?? null,
      });
      // heartbeat sesi (upsert)
      const { data: existing } = await supabase
        .from("visitor_sessions")
        .select("id, page_count")
        .eq("session_id", b.session_id)
        .single();
      if (existing) {
        await supabase
          .from("visitor_sessions")
          .update({ last_path: b.path, page_count: existing.page_count + 1, last_seen_at: new Date().toISOString() })
          .eq("id", existing.id);
      } else {
        await supabase.from("visitor_sessions").insert({
          session_id: b.session_id,
          first_path: b.path,
          last_path: b.path,
          device: b.device ?? null,
          country: country ? decodeURIComponent(country) : null,
          city: city ? decodeURIComponent(city) : null,
        });
      }
    }
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
