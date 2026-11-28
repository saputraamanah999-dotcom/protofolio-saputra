"use client";

import { useCallback, useEffect, useState } from "react";
import { Command } from "cmdk";
import { useTheme } from "next-themes";
import {
  House, FolderKanban, NotebookPen, Images, Mail, Sun, Moon,
  Languages, Copy, FileDown, ShieldCheck, Search, CornerDownLeft,
} from "lucide-react";
import { useRouter, usePathname } from "@/i18n/navigation";
import { toast } from "@/components/glass";

interface Item {
  title: string;
  slug: string;
}

const NAV_SECTIONS = [
  { id: "about", idLabel: "Tentang", enLabel: "About" },
  { id: "skills", idLabel: "Keahlian", enLabel: "Skills" },
  { id: "projects", idLabel: "Proyek", enLabel: "Projects" },
  { id: "experience", idLabel: "Pengalaman", enLabel: "Experience" },
  { id: "services", idLabel: "Layanan", enLabel: "Services" },
  { id: "testimonials", idLabel: "Testimoni", enLabel: "Testimonials" },
  { id: "certificates", idLabel: "Sertifikat", enLabel: "Certificates" },
  { id: "blog", idLabel: "Blog", enLabel: "Blog" },
  { id: "gallery", idLabel: "Galeri", enLabel: "Gallery" },
  { id: "guestbook", idLabel: "Buku Tamu", enLabel: "Guestbook" },
  { id: "contact", idLabel: "Kontak", enLabel: "Contact" },
];

/** Command palette Cmd+K: navigasi, cari proyek/tulisan, aksi cepat. */
export function CommandPalette({
  lang, email, projects, posts,
}: {
  lang: "id" | "en";
  email: string;
  projects: Item[];
  posts: Item[];
}) {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const pathname = usePathname();
  const { theme, setTheme } = useTheme();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((o) => !o);
      }
    };
    const onOpen = () => setOpen(true);
    document.addEventListener("keydown", onKey);
    document.addEventListener("open-palette", onOpen);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("open-palette", onOpen);
    };
  }, []);

  const go = useCallback((href: string) => {
    setOpen(false);
    if (href.startsWith("#")) {
      // anchor: pastikan di beranda dulu
      if (pathname !== "/") {
        router.push(`/${href}`);
      } else {
        document.querySelector(href)?.scrollIntoView({ behavior: "smooth" });
      }
    } else {
      router.push(href);
    }
  }, [pathname, router]);

  const t = {
    placeholder: lang === "id" ? "Ketik perintah atau cari…" : "Type a command or search…",
    empty: lang === "id" ? "Tidak ketemu." : "No results.",
    nav: lang === "id" ? "Navigasi" : "Navigation",
    pages: lang === "id" ? "Halaman" : "Pages",
    projects: lang === "id" ? "Proyek" : "Projects",
    posts: lang === "id" ? "Tulisan" : "Posts",
    actions: lang === "id" ? "Aksi" : "Actions",
    home: lang === "id" ? "Beranda" : "Home",
    allProjects: lang === "id" ? "Semua proyek" : "All projects",
    allPosts: lang === "id" ? "Semua tulisan" : "All posts",
    gallery: lang === "id" ? "Galeri" : "Gallery",
    contact: lang === "id" ? "Kontak" : "Contact",
    toggleTheme: lang === "id" ? "Ganti tema terang/gelap" : "Toggle light/dark theme",
    switchLang: lang === "id" ? "Ganti ke English" : "Switch to Indonesia",
    copyEmail: lang === "id" ? "Salin alamat email" : "Copy email address",
    downloadCV: lang === "id" ? "Unduh CV" : "Download CV",
    admin: "Admin",
    hint: lang === "id" ? "navigasi" : "to navigate",
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[80] flex items-start justify-center px-4 pt-[12vh]" role="dialog" aria-modal="true" aria-label="Command palette">
      <button aria-label="Tutup" className="absolute inset-0 cursor-default bg-black/45 backdrop-blur-sm" onClick={() => setOpen(false)} />
      <Command
        label={t.placeholder}
        className="glass relative w-full max-w-lg overflow-hidden !rounded-[24px]"
      >
        <div className="flex items-center gap-2 border-b border-white/20 px-4">
          <Search size={17} className="shrink-0 opacity-50" />
          <Command.Input
            placeholder={t.placeholder}
            className="type-callout h-13 w-full bg-transparent py-3.5 outline-none placeholder:text-[var(--ink-faint)]"
          />
          <kbd className="type-caption hidden shrink-0 rounded-lg bg-black/8 px-2 py-1 font-mono sm:block dark:bg-white/12">esc</kbd>
        </div>
        <Command.List className="max-h-[46vh] overflow-y-auto p-2">
          <Command.Empty className="type-subhead px-4 py-6 text-center text-[var(--ink-faint)]">
            {t.empty}
          </Command.Empty>

          <Command.Group heading={t.nav} className="cmdk-group">
            {NAV_SECTIONS.map((s) => (
              <Command.Item key={s.id} value={`${s.idLabel} ${s.enLabel} ${s.id}`} onSelect={() => go(`#${s.id}`)} className="cmdk-item">
                <span className="type-caption w-6 shrink-0 font-mono opacity-40">#</span>
                {lang === "id" ? s.idLabel : s.enLabel}
              </Command.Item>
            ))}
          </Command.Group>

          <Command.Group heading={t.pages} className="cmdk-group">
            <Command.Item value={`${t.home} home beranda`} onSelect={() => go("/")} className="cmdk-item">
              <House size={16} /> {t.home}
            </Command.Item>
            <Command.Item value={`${t.allProjects} projects proyek`} onSelect={() => go("/projects")} className="cmdk-item">
              <FolderKanban size={16} /> {t.allProjects}
            </Command.Item>
            <Command.Item value={`${t.allPosts} blog tulisan`} onSelect={() => go("/blog")} className="cmdk-item">
              <NotebookPen size={16} /> {t.allPosts}
            </Command.Item>
            <Command.Item value={`${t.gallery} galeri foto`} onSelect={() => go("/#gallery")} className="cmdk-item">
              <Images size={16} /> {t.gallery}
            </Command.Item>
            <Command.Item value={`${t.contact} kontak email hubungi`} onSelect={() => go("/#contact")} className="cmdk-item">
              <Mail size={16} /> {t.contact}
            </Command.Item>
          </Command.Group>

          {projects.length > 0 && (
            <Command.Group heading={t.projects} className="cmdk-group">
              {projects.slice(0, 6).map((p) => (
                <Command.Item key={p.slug} value={p.title} onSelect={() => go(`/projects/${p.slug}`)} className="cmdk-item">
                  <FolderKanban size={16} /> <span className="truncate">{p.title}</span>
                </Command.Item>
              ))}
            </Command.Group>
          )}

          {posts.length > 0 && (
            <Command.Group heading={t.posts} className="cmdk-group">
              {posts.slice(0, 6).map((p) => (
                <Command.Item key={p.slug} value={p.title} onSelect={() => go(`/blog/${p.slug}`)} className="cmdk-item">
                  <NotebookPen size={16} /> <span className="truncate">{p.title}</span>
                </Command.Item>
              ))}
            </Command.Group>
          )}

          <Command.Group heading={t.actions} className="cmdk-group">
            <Command.Item value={`${t.toggleTheme} theme tema gelap terang`} onSelect={() => { setTheme(theme === "dark" ? "light" : "dark"); setOpen(false); }} className="cmdk-item">
              {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />} {t.toggleTheme}
            </Command.Item>
            <Command.Item value={`${t.switchLang} language bahasa english indonesia`} onSelect={() => { setOpen(false); router.replace(pathname, { locale: lang === "id" ? "en" : "id" }); }} className="cmdk-item">
              <Languages size={16} /> {t.switchLang}
            </Command.Item>
            {email && (
              <Command.Item value={`${t.copyEmail} email copy salin`} onSelect={async () => {
                setOpen(false);
                try {
                  await navigator.clipboard.writeText(email);
                  toast.success(lang === "id" ? "Email tersalin!" : "Email copied!");
                } catch {
                  toast.error("Gagal menyalin");
                }
              }} className="cmdk-item">
                <Copy size={16} /> {t.copyEmail}
              </Command.Item>
            )}
            <Command.Item value={`${t.downloadCV} cv resume unduh download`} onSelect={() => { setOpen(false); window.open("/api/cv/download", "_blank"); }} className="cmdk-item">
              <FileDown size={16} /> {t.downloadCV}
            </Command.Item>
            <Command.Item value="admin login dashboard" onSelect={() => { setOpen(false); window.location.href = "/admin"; }} className="cmdk-item">
              <ShieldCheck size={16} /> {t.admin}
            </Command.Item>
          </Command.Group>
        </Command.List>
        <div className="type-caption flex items-center gap-1.5 border-t border-white/20 px-4 py-2.5 text-[var(--ink-faint)]">
          <kbd className="rounded-md bg-black/8 px-1.5 py-0.5 font-mono dark:bg-white/12">↑↓</kbd>
          {t.hint}
          <kbd className="ml-2 rounded-md bg-black/8 px-1.5 py-0.5 font-mono dark:bg-white/12"><CornerDownLeft size={11} /></kbd>
          buka
        </div>
      </Command>
    </div>
  );
}
