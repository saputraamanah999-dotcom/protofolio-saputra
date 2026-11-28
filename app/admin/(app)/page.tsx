import Link from "next/link";
import {
  Eye, Users, Inbox, Download, MousePointerClick, MessageSquareQuote,
  Plus, Upload, NotebookPen, ArrowUpRight,
} from "lucide-react";
import { GlassSurface, GlassButton, GlassSwitch } from "@/components/glass";
import { PageHeader } from "@/components/admin/ui";
import { TrafficChart, DonutChart, BarsChart } from "@/components/admin/Charts";
import { LiveFeed } from "@/components/admin/LiveFeed";
import { AvailabilityToggle } from "@/components/admin/AvailabilityToggle";
import { getDashboard } from "@/lib/admin/queries";

export const metadata = { title: "Dashboard — Admin" };
export const dynamic = "force-dynamic";

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ days?: string }>;
}) {
  const sp = await searchParams;
  const days = [7, 30, 90].includes(Number(sp.days)) ? Number(sp.days) : 30;
  const d = await getDashboard(days);

  const stats = [
    { icon: <Eye size={20} />, label: "Views hari ini", value: d.todayViews, tone: "text-indigo-500" },
    { icon: <Users size={20} />, label: "Online sekarang", value: d.onlineNow, tone: "text-emerald-500", live: true },
    { icon: <Inbox size={20} />, label: "Pesan belum dibaca", value: d.unreadMessages, tone: "text-rose-500", href: "/admin/messages" },
    { icon: <MessageSquareQuote size={20} />, label: "Guestbook pending", value: d.pendingGuestbook, tone: "text-amber-500", href: "/admin/guestbook" },
    { icon: <Download size={20} />, label: "Unduhan CV", value: d.cvDownloads, tone: "text-teal-500" },
    { icon: <MousePointerClick size={20} />, label: "Klik proyek", value: d.projectClicks, tone: "text-violet-500" },
  ];

  return (
    <div>
      <PageHeader
        title="Dashboard"
        desc={`${d.totalViews.toLocaleString("id-ID")} total views · ${days} hari terakhir`}
        action={
          <div className="flex gap-1.5">
            {[7, 30, 90].map((n) => (
              <Link key={n} href={`/admin?days=${n}`}>
                <GlassButton size="sm" variant={days === n ? "primary" : "ghost"} shine={false}>
                  {n}h
                </GlassButton>
              </Link>
            ))}
          </div>
        }
      />

      {/* kartu statistik */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
        {stats.map((s) => (
          <GlassSurface key={s.label} variant="subtle" interactive className="p-4 !rounded-[22px]">
            <span className={`${s.tone}`}>
              {s.icon}
            </span>
            <div className="mt-2 flex items-center gap-1.5 text-3xl font-bold tracking-tight tabular-nums">
              {s.value}
              {s.live && d.onlineNow > 0 && (
                <span className="relative flex h-2.5 w-2.5">
                  <span className="absolute h-full w-full animate-ping rounded-full bg-emerald-400 opacity-70" />
                  <span className="relative h-2.5 w-2.5 rounded-full bg-emerald-500" />
                </span>
              )}
            </div>
            <p className="type-footnote mt-0.5 text-[var(--ink-muted)]">{s.label}</p>
            {"href" in s && s.href && (
              <Link href={s.href} className="type-caption mt-1 inline-flex items-center gap-0.5 font-bold text-violet-600 dark:text-violet-300">
                Lihat <ArrowUpRight size={12} />
              </Link>
            )}
          </GlassSurface>
        ))}
      </div>

      {/* quick actions + availability */}
      <div className="mt-3 grid gap-3 lg:grid-cols-[1.4fr_1fr]">
        <GlassSurface variant="subtle" className="p-4 !rounded-[22px]">
          <p className="type-footnote font-bold tracking-wide uppercase opacity-60">Aksi cepat</p>
          <div className="mt-2.5 flex flex-wrap gap-2">
            <Link href="/admin/projects/new">
              <GlassButton size="sm"><Plus size={15} /> Proyek</GlassButton>
            </Link>
            <Link href="/admin/media">
              <GlassButton size="sm" variant="secondary"><Upload size={15} /> Upload foto</GlassButton>
            </Link>
            <Link href="/admin/blog_posts/new">
              <GlassButton size="sm" variant="ghost"><NotebookPen size={15} /> Tulis blog</GlassButton>
            </Link>
          </div>
        </GlassSurface>
        <AvailabilityToggle initial={d.available} />
      </div>

      {/* grafik */}
      <div className="mt-3 grid gap-3 lg:grid-cols-2">
        <GlassSurface className="p-5">
          <h2 className="type-headline">Traffic {days} hari</h2>
          <TrafficChart data={d.traffic} />
        </GlassSurface>
        <GlassSurface className="p-5">
          <h2 className="type-headline">Jam tersibuk</h2>
          <BarsChart data={d.hours.map((h) => ({ name: h.hour, value: h.views }))} />
        </GlassSurface>
        <GlassSurface className="p-5">
          <h2 className="type-headline">Perangkat</h2>
          <DonutChart data={d.devices} />
        </GlassSurface>
        <GlassSurface className="p-5">
          <h2 className="type-headline">Negara</h2>
          <DonutChart data={d.countries} />
        </GlassSurface>
        <GlassSurface className="p-5">
          <h2 className="type-headline">Halaman populer</h2>
          <ul className="mt-3 flex flex-col gap-2">
            {d.topPages.map((p) => (
              <li key={p.path} className="flex items-center gap-3">
                <span className="type-subhead min-w-0 flex-1 truncate font-mono">{p.path}</span>
                <span className="type-subhead font-bold tabular-nums">{p.views}</span>
              </li>
            ))}
            {d.topPages.length === 0 && <li className="type-subhead text-[var(--ink-faint)]">Belum ada data.</li>}
          </ul>
        </GlassSurface>
        <GlassSurface className="p-5">
          <h2 className="type-headline">Sumber traffic</h2>
          <ul className="mt-3 flex flex-col gap-2">
            {d.referrers.map((r) => (
              <li key={r.name} className="flex items-center gap-3">
                <span className="type-subhead min-w-0 flex-1 truncate">{r.name}</span>
                <span className="type-subhead font-bold tabular-nums">{r.value}</span>
              </li>
            ))}
            {d.referrers.length === 0 && <li className="type-subhead text-[var(--ink-faint)]">Belum ada data.</li>}
          </ul>
        </GlassSurface>
      </div>

      {/* feed aktivitas live */}
      <div className="mt-3">
        <LiveFeed initial={d.feed} />
      </div>

    </div>
  );
}
