import { NextResponse } from "next/server";
import { createStaticClient } from "@/lib/supabase/static";
import { createAdminClient } from "@/lib/supabase/admin";

/** Unduh CV: redirect ke file + tambah counter. */
export async function GET() {
  try {
    const supabase = createStaticClient();
    if (!supabase) throw new Error("no db");
    const { data } = await supabase
      .from("profiles")
      .select("resume_url, resume_downloads")
      .eq("slug", "eddi-saputra")
      .single();
    if (!data?.resume_url) {
      return NextResponse.json({ error: "CV belum tersedia." }, { status: 404 });
    }
    try {
      const admin = createAdminClient();
      await admin
        .from("profiles")
        .update({ resume_downloads: ((data.resume_downloads as number) ?? 0) + 1 })
        .eq("slug", "eddi-saputra");
    } catch {}
    return NextResponse.redirect(data.resume_url as string, { status: 302 });
  } catch {
    return NextResponse.json({ error: "CV belum tersedia." }, { status: 404 });
  }
}
