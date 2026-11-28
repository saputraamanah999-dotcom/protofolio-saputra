"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { createClient } from "@/lib/supabase/server";
import { getAdmin } from "./auth";
import { RESOURCES, type TableName } from "./resources";

const EXTRA_TABLES: TableName[] = [
  "messages", "guestbook", "media_library", "site_settings",
  "theme_settings", "notification_prefs", "notifications",
];
const ALLOWED = new Set<string>([
  ...Object.values(RESOURCES).map((r) => r.table),
  ...EXTRA_TABLES,
]);

function assertTable(table: string): asserts table is TableName {
  if (!ALLOWED.has(table)) throw new Error("Tabel tidak diizinkan.");
}

async function requireAdmin() {
  const admin = await getAdmin();
  if (!admin) throw new Error("Unauthorized");
  return admin;
}

async function audit(table: string, action: string, recordId?: string, changes?: unknown) {
  try {
    const admin = await getAdmin();
    if (!admin) return;
    const h = await headers();
    const supabase = await createClient();
    await supabase.from("audit_logs").insert({
      actor_id: admin.userId,
      actor_email: admin.email,
      action,
      table_name: table,
      record_id: recordId ?? null,
      changes: changes ? JSON.parse(JSON.stringify(changes).slice(0, 4000)) : null,
      ip: h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? null,
    });
  } catch {}
}

function revalidateSite() {
  revalidatePath("/", "layout");
}

function slugify(s: string): string {
  return s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 80);
}

/* ─── Login ─────────────────────────────────────────────────── */
export async function logLogin(email: string) {
  const admin = await getAdmin();
  if (!admin) return;
  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const supabase = await createClient();
  await supabase
    .from("admin_users")
    .update({ last_login_at: new Date().toISOString(), last_login_ip: ip })
    .eq("user_id", admin.userId);
  await audit("admin_users", "login", admin.userId, {
    email, ip, ua: h.get("user-agent")?.slice(0, 200),
  });
}

/* ─── Generic CRUD ──────────────────────────────────────────── */
export type Row = Record<string, unknown> & { id: string };

export async function listResource(
  table: TableName,
  opts: { search?: string; trash?: boolean; limit?: number } = {}
): Promise<Row[]> {
  assertTable(table);
  await requireAdmin();
  const supabase = await createClient();
  let q = supabase.from(table).select("*").order("sort_order", { ascending: true }).order("created_at", { ascending: false }).limit(opts.limit ?? 200);
  if (opts.trash) q = q.not("deleted_at", "is", null);
  else q = q.is("deleted_at", null);
  const { data, error } = await q;
  if (error) throw new Error(error.message);
  let rows = (data ?? []) as Row[];
  if (opts.search) {
    const s = opts.search.toLowerCase();
    rows = rows.filter((r) => JSON.stringify(r).toLowerCase().includes(s));
  }
  return rows;
}

export async function getResource(table: TableName, id: string): Promise<Row | null> {
  assertTable(table);
  await requireAdmin();
  const supabase = await createClient();
  const { data, error } = await supabase.from(table).select("*").eq("id", id).single();
  if (error) return null;
  return data as Row;
}

export async function saveResource(
  table: TableName, id: string | null, values: Record<string, unknown>
): Promise<{ ok: boolean; id?: string; error?: string }> {
  try {
    assertTable(table);
    await requireAdmin();
    const supabase = await createClient();
    const payload: Record<string, unknown> = { ...values };
    delete payload.id;
    delete payload.created_at;
    delete payload.updated_at;
    // kosong → null untuk field opsional
    for (const k of Object.keys(payload)) {
      if (payload[k] === "") payload[k] = null;
    }
    // auto slug
    if ((table === "projects" || table === "blog_posts") && !payload.slug) {
      const base = (payload.title_id || payload.title_en || "item") as string;
      payload.slug = `${slugify(base)}-${Date.now().toString(36)}`;
    }
    // auto published_at saat publish
    if ((table === "projects" || table === "blog_posts") && payload.is_published === true && !payload.published_at) {
      payload.published_at = new Date().toISOString();
    }

    if (id) {
      const { error } = await supabase.from(table).update(payload).eq("id", id);
      if (error) throw error;
      await audit(table, "update", id, payload);
      revalidateSite();
      return { ok: true, id };
    }
    if (table === "projects" && !payload.client_token) {
      payload.client_token = Math.random().toString(36).slice(2, 10) + Math.random().toString(36).slice(2, 6);
    }
    const { data, error } = await supabase.from(table).insert(payload).select("id").single();
    if (error) throw error;
    await audit(table, "create", (data as { id: string }).id, payload);
    revalidateSite();
    return { ok: true, id: (data as { id: string }).id };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Gagal menyimpan." };
  }
}

export async function setPublish(table: TableName, id: string, published: boolean) {
  return saveResource(table, id, { is_published: published });
}

export async function softDelete(table: TableName, id: string) {
  assertTable(table);
  await requireAdmin();
  const supabase = await createClient();
  const { error } = await supabase.from(table).update({ deleted_at: new Date().toISOString() }).eq("id", id);
  if (error) throw new Error(error.message);
  await audit(table, "delete", id);
  revalidateSite();
}

export async function restoreRow(table: TableName, id: string) {
  assertTable(table);
  await requireAdmin();
  const supabase = await createClient();
  const { error } = await supabase.from(table).update({ deleted_at: null }).eq("id", id);
  if (error) throw new Error(error.message);
  await audit(table, "restore", id);
  revalidateSite();
}

export async function hardDelete(table: TableName, id: string) {
  assertTable(table);
  const admin = await requireAdmin();
  if (admin.role !== "owner") throw new Error("Hanya owner yang bisa hapus permanen.");
  const supabase = await createClient();
  const { error } = await supabase.from(table).delete().eq("id", id);
  if (error) throw new Error(error.message);
  await audit(table, "hard_delete", id);
  revalidateSite();
}

export async function duplicateRow(table: TableName, id: string): Promise<{ ok: boolean; id?: string }> {
  assertTable(table);
  await requireAdmin();
  const row = await getResource(table, id);
  if (!row) throw new Error("Data tidak ditemukan.");
  const copy: Record<string, unknown> = { ...row };
  delete copy.id;
  delete copy.created_at;
  delete copy.updated_at;
  delete copy.deleted_at;
  copy.is_published = false;
  if (typeof copy.slug === "string") copy.slug = `${copy.slug}-copy-${Date.now().toString(36)}`;
  if (typeof copy.title_id === "string") copy.title_id = `${copy.title_id} (kopi)`;
  const res = await saveResource(table, null, copy);
  if (res.ok) await audit(table, "duplicate", res.id, { from: id });
  return res;
}

export async function reorderRows(table: TableName, orderedIds: string[]) {
  assertTable(table);
  await requireAdmin();
  const supabase = await createClient();
  await Promise.all(
    orderedIds.map((id, i) =>
      supabase.from(table).update({ sort_order: i }).eq("id", id)
    )
  );
  await audit(table, "reorder");
  revalidateSite();
}

export async function bulkAction(table: TableName, action: "publish" | "unpublish" | "delete" | "restore", ids: string[]) {
  assertTable(table);
  await requireAdmin();
  const supabase = await createClient();
  if (action === "publish" || action === "unpublish") {
    await supabase.from(table).update({ is_published: action === "publish" }).in("id", ids);
  } else if (action === "delete") {
    await supabase.from(table).update({ deleted_at: new Date().toISOString() }).in("id", ids);
  } else {
    await supabase.from(table).update({ deleted_at: null }).in("id", ids);
  }
  await audit(table, `bulk_${action}`, undefined, { ids });
  revalidateSite();
}

/* ─── Settings ──────────────────────────────────────────────── */
async function saveSingleton(table: "site_settings" | "theme_settings" | "notification_prefs", values: Record<string, unknown>) {
  await requireAdmin();
  const supabase = await createClient();
  const { error } = await supabase.from(table).update(values).eq("id", "main");
  if (error) throw new Error(error.message);
  await audit(table, "update", "main", values);
  revalidateSite();
}

export async function saveSiteSettings(values: Record<string, unknown>) {
  return saveSingleton("site_settings", values);
}
export async function saveThemeSettings(values: Record<string, unknown>) {
  return saveSingleton("theme_settings", values);
}
export async function saveNotifPrefs(values: Record<string, unknown>) {
  return saveSingleton("notification_prefs", values);
}

export async function setAvailability(available: boolean) {
  await requireAdmin();
  const supabase = await createClient();
  const { error } = await supabase
    .from("profiles")
    .update({ available_for_work: available })
    .eq("slug", "eddi-saputra");
  if (error) throw new Error(error.message);
  await audit("profiles", "update", "availability", { available_for_work: available });
  revalidateSite();
}

/* ─── Backup ────────────────────────────────────────────────── */
export async function exportTable(table: string): Promise<Row[]> {
  assertTable(table);
  await requireAdmin();
  const supabase = await createClient();
  const { data, error } = await supabase.from(table as TableName).select("*").limit(5000);
  if (error) throw new Error(error.message);
  await audit(table, "export");
  return (data ?? []) as Row[];
}

export async function importTable(table: string, rows: Record<string, unknown>[]): Promise<{ ok: boolean; count?: number; error?: string }> {
  try {
    assertTable(table);
    const admin = await requireAdmin();
    if (admin.role !== "owner") throw new Error("Hanya owner yang bisa import.");
    if (!Array.isArray(rows) || rows.length === 0 || rows.length > 1000) {
      throw new Error("File harus berisi 1–1000 baris.");
    }
    const supabase = await createClient();
    const clean = rows.map((r) => {
      const c = { ...r };
      delete c.created_at;
      delete c.updated_at;
      return c;
    });
    const { error } = await supabase.from(table as TableName).upsert(clean, { onConflict: "id" });
    if (error) throw error;
    await audit(table, "import", undefined, { count: clean.length });
    revalidateSite();
    return { ok: true, count: clean.length };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Import gagal." };
  }
}
