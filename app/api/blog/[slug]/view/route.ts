import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

/** Tambah view counter tulisan (server-side, 1x per request). */
export async function POST(_: Request, { params }: { params: Promise<{ slug: string }> }) {
  try {
    const { slug } = await params;
    const supabase = createAdminClient();
    const { data } = await supabase.from("blog_posts").select("id, views").eq("slug", slug).single();
    if (!data) return NextResponse.json({ ok: false }, { status: 404 });
    await supabase.from("blog_posts").update({ views: (data.views ?? 0) + 1 }).eq("id", data.id);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
