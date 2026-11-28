import { NextResponse } from "next/server";
import { z } from "zod";
import { createHash } from "crypto";
import { createClient } from "@/lib/supabase/server";
import { rateLimit, clientIp } from "@/lib/rate-limit";
import { sendPushToAdmins } from "@/lib/push";

const COLORS = ["#7c3aed", "#14b8a6", "#f59e0b", "#fb7185", "#4f46e5", "#10b981"];

const bodySchema = z.object({
  name: z.string().min(2).max(60),
  message: z.string().min(3).max(500),
  website: z.string().max(120).optional().default(""),
  company: z.string().max(0).optional(), // honeypot
});

/** Terima pesan guestbook (moderasi manual) + push ke admin. */
export async function POST(req: Request) {
  try {
    const ip = clientIp(req);
    if (!rateLimit(`guestbook:${ip}`, 5, 60 * 60 * 1000)) {
      return NextResponse.json({ error: "Terlalu sering. Coba lagi nanti." }, { status: 429 });
    }
    const parsed = bodySchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) {
      return NextResponse.json({ error: "Data tidak valid." }, { status: 400 });
    }
    const f = parsed.data;
    if (f.company) {
      // honeypot kena — pura-pura sukses
      return NextResponse.json({ ok: true });
    }

    const ipHash = createHash("sha256").update(ip).digest("hex").slice(0, 32);
    const supabase = await createClient();
    const { error } = await supabase.from("guestbook").insert({
      name: f.name.trim(),
      message: f.message.trim(),
      website: f.website.trim() || null,
      avatar_color: COLORS[Math.floor(Math.random() * COLORS.length)],
      ip_hash: ipHash,
    });
    if (error) throw error;

    await sendPushToAdmins({
      title: "Guestbook baru",
      body: `${f.name.trim()}: ${f.message.trim()}`,
      url: "/admin/guestbook",
      tag: "guestbook",
      type: "guestbook",
    });

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Gagal mengirim pesan." }, { status: 500 });
  }
}
