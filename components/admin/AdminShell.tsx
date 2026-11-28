"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard, User, FolderKanban, Code2, Briefcase, GraduationCap,
  NotebookPen, Image as ImageIcon, Images, MessageSquareQuote, Star,
  BriefcaseBusiness, Award, Share2, Inbox, Settings, ScrollText, Database,
  LogOut, Menu, X,
} from "lucide-react";
import { GlassSurface, ThemeToggle } from "@/components/glass";
import { NotificationBell } from "./NotificationBell";
import { IdleLogout } from "./IdleLogout";
import { createClient } from "@/lib/supabase/client";
import type { AdminSession } from "@/lib/admin/auth";
import { cn } from "@/lib/utils";

const GROUPS: { title: string; items: { href: string; label: string; icon: React.ReactNode; badge?: number }[] }[] = [
  {
    title: "Utama",
    items: [
      { href: "/admin", label: "Dashboard", icon: <LayoutDashboard size={19} /> },
      { href: "/admin/messages", label: "Pesan", icon: <Inbox size={19} />, badge: 0 },
      { href: "/admin/guestbook", label: "Guestbook", icon: <MessageSquareQuote size={19} />, badge: 0 },
      { href: "/admin/media", label: "Media", icon: <Images size={19} /> },
    ],
  },
  {
    title: "Konten",
    items: [
      { href: "/admin/profiles", label: "Profil", icon: <User size={19} /> },
      { href: "/admin/projects", label: "Proyek", icon: <FolderKanban size={19} /> },
      { href: "/admin/skills", label: "Skills", icon: <Code2 size={19} /> },
      { href: "/admin/experiences", label: "Pengalaman", icon: <Briefcase size={19} /> },
      { href: "/admin/education", label: "Pendidikan", icon: <GraduationCap size={19} /> },
      { href: "/admin/blog_posts", label: "Blog", icon: <NotebookPen size={19} /> },
      { href: "/admin/gallery", label: "Galeri", icon: <ImageIcon size={19} /> },
      { href: "/admin/testimonials", label: "Testimoni", icon: <Star size={19} /> },
      { href: "/admin/services", label: "Layanan", icon: <BriefcaseBusiness size={19} /> },
      { href: "/admin/certificates", label: "Sertifikat", icon: <Award size={19} /> },
      { href: "/admin/social_links", label: "Sosial", icon: <Share2 size={19} /> },
    ],
  },
  {
    title: "Sistem",
    items: [
      { href: "/admin/settings", label: "Pengaturan", icon: <Settings size={19} /> },
      { href: "/admin/audit", label: "Audit Log", icon: <ScrollText size={19} /> },
      { href: "/admin/backup", label: "Backup", icon: <Database size={19} /> },
    ],
  },
];

const MOBILE_TABS = [
  { href: "/admin", label: "Home", icon: <LayoutDashboard size={21} /> },
  { href: "/admin/projects", label: "Proyek", icon: <FolderKanban size={21} /> },
  { href: "/admin/messages", label: "Pesan", icon: <Inbox size={21} /> },
  { href: "/admin/media", label: "Media", icon: <Images size={21} /> },
  { href: "/admin/settings", label: "Setting", icon: <Settings size={21} /> },
];

export function AdminShell({
  admin, badges, children,
}: {
  admin: AdminSession;
  badges: { unreadMessages: number; pendingGuestbook: number; unreadNotifications: number };
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);

  const logout = async () => {
    await createClient().auth.signOut();
    router.replace("/admin/login");
  };

  const badgeFor = (href: string) =>
    href === "/admin/messages" ? badges.unreadMessages
    : href === "/admin/guestbook" ? badges.pendingGuestbook
    : 0;

  const nav = (onNavigate?: () => void) => (
    <div className="flex h-full flex-col gap-5 overflow-y-auto">
      {GROUPS.map((g) => (
        <div key={g.title}>
          <p className="type-caption px-3 font-bold tracking-[0.15em] uppercase opacity-50">{g.title}</p>
          <ul className="mt-1.5 flex flex-col gap-0.5">
            {g.items.map((item) => {
              const active = item.href === "/admin" ? pathname === "/admin" : pathname.startsWith(item.href);
              const badge = badgeFor(item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={onNavigate}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "type-subhead flex items-center gap-3 rounded-2xl px-3 py-2.5 font-medium transition",
                      active
                        ? "bg-[linear-gradient(135deg,rgba(124,58,237,0.22),rgba(45,212,191,0.18))] font-bold shadow-[inset_0_1px_0_rgba(255,255,255,0.4)]"
                        : "text-[var(--ink-muted)] hover:bg-white/25 hover:text-[var(--ink)] dark:hover:bg-white/8"
                    )}
                  >
                    <span className={active ? "text-violet-600 dark:text-violet-300" : ""}>{item.icon}</span>
                    <span className="flex-1">{item.label}</span>
                    {badge > 0 && (
                      <span className="grid h-5 min-w-5 place-items-center rounded-full bg-rose-500 px-1.5 text-[11px] font-bold text-white">
                        {badge > 99 ? "99+" : badge}
                      </span>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </div>
  );

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-[1400px] gap-5 px-3 py-3 sm:px-5 sm:py-5">
      <IdleLogout />
      {/* sidebar desktop */}
      <GlassSurface className="sticky top-5 hidden h-[calc(100dvh-40px)] w-64 shrink-0 flex-col p-4 lg:flex">
        <Link href="/admin" className="type-title-2 px-2 pt-1 font-bold tracking-tight">
          Saputra<span className="text-gradient">.</span>
          <span className="type-caption ml-2 rounded-full bg-violet-500/15 px-2 py-0.5 align-middle font-bold text-violet-600 uppercase dark:text-violet-300">
            Admin
          </span>
        </Link>
        <div className="mt-4 min-h-0 flex-1">{nav()}</div>
        <div className="mt-3 border-t border-white/30 pt-3">
          <p className="type-footnote truncate px-2 font-bold">{admin.email}</p>
          <p className="type-caption px-2 capitalize opacity-60">{admin.role}</p>
          <button
            type="button"
            onClick={logout}
            className="type-subhead mt-2 flex w-full items-center gap-2 rounded-2xl px-3 py-2 font-semibold text-rose-500 transition hover:bg-rose-500/10"
          >
            <LogOut size={17} /> Keluar
          </button>
        </div>
      </GlassSurface>

      <div className="min-w-0 flex-1 pb-28 lg:pb-8">
        {/* topbar */}
        <GlassSurface variant="subtle" className="sticky top-3 z-40 !rounded-full p-2 sm:top-5">
          <div className="flex items-center gap-2 pl-2">
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="Buka menu"
              className="haptic grid h-10 w-10 place-items-center rounded-full bg-white/25 lg:hidden dark:bg-white/8"
            >
              <Menu size={18} />
            </button>
            <span className="type-headline lg:hidden">
              Saputra<span className="text-gradient">.</span>
              <span className="type-caption ml-1.5 rounded-full bg-violet-500/15 px-2 py-0.5 align-middle font-bold text-violet-600 uppercase dark:text-violet-300">
                Admin
              </span>
            </span>
            <div className="ml-auto flex items-center gap-2">
              <NotificationBell initialUnread={badges.unreadNotifications} />
              <ThemeToggle />
              <button
                type="button"
                onClick={logout}
                aria-label="Keluar"
                className="haptic grid h-10 w-10 place-items-center rounded-full bg-rose-500/15 text-rose-500 lg:hidden"
              >
                <LogOut size={17} />
              </button>
            </div>
          </div>
        </GlassSurface>

        {/* drawer mobile */}
        {menuOpen && (
          <div className="fixed inset-0 z-[80] lg:hidden">
            <div className="absolute inset-0 bg-black/40" onClick={() => setMenuOpen(false)} aria-hidden />
            <GlassSurface variant="strong" className="absolute top-0 bottom-0 left-0 w-[300px] !rounded-none p-4">
              <div className="mb-3 flex items-center justify-between px-2">
                <span className="type-headline font-bold">Menu</span>
                <button
                  type="button"
                  onClick={() => setMenuOpen(false)}
                  aria-label="Tutup menu"
                  className="grid h-9 w-9 place-items-center rounded-full bg-black/8 dark:bg-white/12"
                >
                  <X size={17} />
                </button>
              </div>
              <div className="h-[calc(100%-60px)]">{nav(() => setMenuOpen(false))}</div>
            </GlassSurface>
          </div>
        )}

        <div className="mt-4">{children}</div>
      </div>

      {/* tab bar mobile */}
      <nav aria-label="Navigasi admin" className="fixed inset-x-3 bottom-3 z-[70] pb-safe lg:hidden">
        <div className="glass glass-strong mx-auto grid max-w-md grid-cols-5 rounded-full p-1.5">
          {MOBILE_TABS.map((item) => {
            const active = item.href === "/admin" ? pathname === "/admin" : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative flex flex-col items-center gap-0.5 rounded-full py-2",
                  active ? "text-violet-600 dark:text-violet-300" : "text-[var(--ink-faint)]"
                )}
              >
                {active && (
                  <span className="absolute inset-0 rounded-full bg-[linear-gradient(135deg,rgba(124,58,237,0.22),rgba(45,212,191,0.18))]" />
                )}
                <span className="relative">{item.icon}</span>
                <span className="relative text-[10px] leading-none font-semibold">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
