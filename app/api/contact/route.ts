import { NextResponse } from "next/server";
import { z } from "zod";
import { createHash } from "crypto";
import { createClient } from "@/lib/supabase/server";
import { rateLimit, clientIp } from "@/lib/rate-limit";
import { verifyTurnstile } from "@/lib/turnstile";
import { sendPushToAdmins } from "@/lib/push";

const bodySchema = z.object({
  name: z.string().min(2).max(100),
  email: z.string().email().max(160),
  subject: z.string().max(200).optional().default(""),
  message: z.string().min(10).max(5000),
  turnstileToken: z.string().optional(),
});

export async function POST(req: Request) {
  try {
    const ip = clientIp(req);
    if (!rateLimit(`contact:${ip}`, 5, 60 * 60 * 1000)) {
      return NextResponse.json({ error: "Terlalu sering. Coba lagi nanti." }, { status: 429 });
    }

    const parsed = bodySchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) {
      return NextResponse.json({ error: "Data tidak valid." }, { status: 400 });
    }
    const { name, email, subject, message, turnstileToken } = parsed.data;

    if (!(await verifyTurnstile(turnstileToken, ip))) {
      return NextResponse.json({ error: "Verifikasi captcha gagal." }, { status: 400 });
    }

    const ipHash = createHash("sha256").update(ip).digest("hex").slice(0, 32);
    const supabase = await createClient();
    const { error } = await supabase.from("messages").insert({
      name: name.trim(),
      email: email.trim(),
      subject: subject.trim(),
      message: message.trim(),
      ip_hash: ipHash,
      user_agent: req.headers.get("user-agent")?.slice(0, 300) ?? null,
    });
    if (error) throw error;

    // Push ke perangkat admin (hormati DND; gagal push tidak menggagalkan kirim)
    await sendPushToAdmins({
      title: "Pesan baru",
      body: `${name.trim()}: ${subject.trim() || message.trim()}`,
      url: "/admin/messages",
      tag: "message",
      type: "message",
    });

    // Notifikasi in-app admin dibuat otomatis via trigger DB.
    // Email via Resend di-fase-4 (butuh RESEND_API_KEY); coba kirim bila ada.
    const resendKey = process.env.RESEND_API_KEY;
    const notifyTo = process.env.ADMIN_NOTIFY_EMAIL;
    if (resendKey && notifyTo) {
      try {
        const { Resend } = await import("resend");
        const resend = new Resend(resendKey);
        await resend.emails.send({
          from: process.env.RESEND_FROM ?? "Portfolio <onboarding@resend.dev>",
          to: notifyTo,
          subject: `Pesan baru: ${subject || name}`,
          text: `Dari: ${name} <${email}>\n\n${message}`,
        });
      } catch {
        /* email gagal — pesan sudah aman di DB */
      }
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Gagal mengirim pesan." }, { status: 500 });
  }
}
