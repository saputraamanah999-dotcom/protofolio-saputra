"use client";

import { WifiOff, RotateCcw, House } from "lucide-react";
import { useLocale } from "next-intl";
import { GlassSurface, GlassButton } from "@/components/glass";
import { Link } from "@/i18n/navigation";

/** Halaman offline (disajikan service worker saat tidak ada koneksi). */
export default function OfflinePage() {
  const locale = useLocale() as "id" | "en";
  const t = {
    title: locale === "id" ? "Kamu sedang offline" : "You're offline",
    desc: locale === "id"
      ? "Periksa koneksi internetmu, lalu coba lagi."
      : "Check your internet connection, then try again.",
    retry: locale === "id" ? "Coba lagi" : "Try again",
    home: locale === "id" ? "Beranda" : "Home",
  };
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md items-center justify-center px-5">
      <GlassSurface className="w-full p-8 text-center">
        <span className="mx-auto grid h-16 w-16 place-items-center rounded-3xl bg-amber-500/15 text-amber-500">
          <WifiOff size={30} />
        </span>
        <h1 className="type-title-1 mt-4 tracking-tight">{t.title}</h1>
        <p className="type-body mt-2 text-[var(--ink-muted)]">{t.desc}</p>
        <div className="mt-6 flex flex-col gap-2">
          <GlassButton onClick={() => window.location.reload()}>
            <RotateCcw size={17} /> {t.retry}
          </GlassButton>
          <Link href="/">
            <GlassButton variant="ghost" className="w-full">
              <House size={17} /> {t.home}
            </GlassButton>
          </Link>
        </div>
      </GlassSurface>
    </main>
  );
}
