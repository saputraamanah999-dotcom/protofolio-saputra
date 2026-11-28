import { createClient } from "@/lib/supabase/server";
import { GlassSurface } from "@/components/glass";
import { PageHeader, EmptyState } from "@/components/admin/ui";
import type { AuditLog } from "@/lib/fields";

export const metadata = { title: "Audit Log — Admin" };
export const dynamic = "force-dynamic";

export default async function AuditPage() {
  let logs: AuditLog[] = [];
  try {
    const supabase = await createClient();
    const { data } = await supabase
      .from("audit_logs")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(200);
    logs = (data ?? []) as AuditLog[];
  } catch {}

  return (
    <div>
      <PageHeader title="Audit Log" desc="Siapa mengubah apa & kapan" />
      {logs.length === 0 ? (
        <EmptyState title="Belum ada log" />
      ) : (
        <div className="flex flex-col gap-2">
          {logs.map((l) => (
            <GlassSurface key={l.id} variant="subtle" className="!rounded-[18px] p-3.5">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <span className="type-caption rounded-full bg-violet-500/15 px-2.5 py-0.5 font-bold text-violet-600 dark:text-violet-300">
                  {l.action}
                </span>
                <span className="type-subhead font-mono">{l.table_name}</span>
                <span className="type-subhead ml-auto text-[var(--ink-muted)]">{l.actor_email ?? "sistem"}</span>
              </div>
              <p className="type-caption mt-1 text-[var(--ink-faint)]">
                {new Intl.DateTimeFormat("id-ID", {
                  day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", second: "2-digit",
                }).format(new Date(l.created_at))}
                {l.record_id ? ` · ${l.record_id.slice(0, 8)}` : ""}
                {l.ip ? ` · ${l.ip}` : ""}
              </p>
            </GlassSurface>
          ))}
        </div>
      )}
    </div>
  );
}
