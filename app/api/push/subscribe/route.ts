import { NextResponse } from "next/server";
import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import { rateLimit, clientIp } from "@/lib/rate-limit";

const bodySchema = z.object({
  endpoint: z.string().url().max(2000),
  keys: z.object({
    p256dh: z.string().min(10).max(500),
    auth: z.string().min(10).max(500),
  }),
  label: z.string().max(120).optional(),
});

/** Simpan subscription push perangkat admin. */
export async function POST(req: Request) {
  const ip = clientIp(req);
  if (!rateLimit(`push:${ip}`, 20, 60 * 60 * 1000)) {
    return NextResponse.json({ error: "Terlalu sering." }, { status: 429 });
  }
  const parsed = bodySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Data tidak valid." }, { status: 400 });
  }
  try {
    const admin = createAdminClient();
    const { error } = await admin.from("push_subscriptions").upsert(
      {
        endpoint: parsed.data.endpoint,
        p256dh: parsed.data.keys.p256dh,
        auth_key: parsed.data.keys.auth,
        label: parsed.data.label ?? null,
        user_agent: req.headers.get("user-agent")?.slice(0, 300) ?? null,
        deleted_at: null,
      },
      { onConflict: "endpoint" }
    );
    if (error) throw error;
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Gagal menyimpan." }, { status: 500 });
  }
}

/** Hapus subscription push perangkat. */
export async function DELETE(req: Request) {
  const parsed = z.object({ endpoint: z.string().url() }).safeParse(
    await req.json().catch(() => null)
  );
  if (!parsed.success) {
    return NextResponse.json({ error: "Data tidak valid." }, { status: 400 });
  }
  try {
    const admin = createAdminClient();
    await admin
      .from("push_subscriptions")
      .update({ deleted_at: new Date().toISOString() })
      .eq("endpoint", parsed.data.endpoint);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Gagal menghapus." }, { status: 500 });
  }
}
