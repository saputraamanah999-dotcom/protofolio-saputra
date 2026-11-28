"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Download, X, Share } from "lucide-react";
import { GlassButton } from "@/components/glass";

interface BIPEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: string }>;
}

const KEY = "install-dismissed-at";
const WEEK = 7 * 24 * 3600 * 1000;

/** Banner install PWA: beforeinstallprompt (Android/desktop) + panduan iOS. */
export function InstallPrompt({ lang }: { lang: "id" | "en" }) {
  const [bip, setBip] = useState<BIPEvent | null>(null);
  const [ios, setIos] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      const last = Number(localStorage.getItem(KEY) || 0);
      if (Date.now() - last < WEEK) return;
    } catch {}
    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (navigator as Navigator & { standalone?: boolean }).standalone === true;
    if (standalone) return;

    const onBIP = (e: Event) => {
      e.preventDefault();
      setBip(e as BIPEvent);
      setVisible(true);
    };
    window.addEventListener("beforeinstallprompt", onBIP);

    const isIos = /iphone|ipad|ipod/i.test(navigator.userAgent) && !(window as unknown as { MSStream?: unknown }).MSStream;
    if (isIos) {
      const t = setTimeout(() => setVisible(true), 6000);
      setIos(true);
      return () => {
        window.removeEventListener("beforeinstallprompt", onBIP);
        clearTimeout(t);
      };
    }
    return () => window.removeEventListener("beforeinstallprompt", onBIP);
  }, []);

  const dismiss = () => {
    setVisible(false);
    try {
      localStorage.setItem(KEY, String(Date.now()));
    } catch {}
  };

  const install = async () => {
    if (!bip) return;
    await bip.prompt();
    await bip.userChoice.catch(() => {});
    dismiss();
  };

  const t = {
    title: lang === "id" ? "Install aplikasi?" : "Install the app?",
    desc: lang === "id" ? "Akses cepat dari layar utama, bisa dibuka offline." : "Quick access from your home screen, works offline.",
    install: lang === "id" ? "Install" : "Install",
    iosHint: lang === "id" ? "Ketuk Bagikan lalu “Tambah ke Layar Utama”." : "Tap Share, then “Add to Home Screen”.",
  };

  return (
    <AnimatePresence>
      {visible && (bip || ios) && (
        <motion.div
          initial={{ opacity: 0, y: 32, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 32, scale: 0.96 }}
          className="glass fixed right-4 bottom-24 left-4 z-[60] mx-auto max-w-sm rounded-[24px] p-4 sm:right-6 sm:left-auto sm:w-80"
          role="dialog"
          aria-label={t.title}
        >
          <div className="flex items-start gap-3">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-[linear-gradient(135deg,#4f46e5,#14b8a6)] text-white">
              {ios && !bip ? <Share size={20} /> : <Download size={20} />}
            </span>
            <div className="min-w-0 flex-1">
              <p className="type-headline">{t.title}</p>
              <p className="type-footnote mt-0.5 text-[var(--ink-muted)]">{ios && !bip ? t.iosHint : t.desc}</p>
            </div>
            <button type="button" onClick={dismiss} aria-label="Tutup"
              className="grid h-8 w-8 shrink-0 place-items-center rounded-full hover:bg-black/5">
              <X size={15} />
            </button>
          </div>
          {bip && (
            <GlassButton size="sm" className="mt-3 w-full" onClick={install}>
              <Download size={15} /> {t.install}
            </GlassButton>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
