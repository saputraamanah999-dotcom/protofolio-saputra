import { NextResponse } from "next/server";
import { getAdmin } from "@/lib/admin/auth";
import { sendPushToAdmins } from "@/lib/push";

/** Kirim push percobaan (khusus admin login). */
export async function POST() {
  const admin = await getAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  await sendPushToAdmins({
    title: "Tes push Saputra",
    body: "Push notification berfungsi! Kamu akan diberi tahu saat ada pesan/guestbook baru.",
    url: "/admin",
    tag: "test",
    type: "message",
  });
  return NextResponse.json({ ok: true });
}
