"use client";

import { useState } from "react";
import { useLocale } from "next-intl";
import { Share2, Link2, Check } from "lucide-react";
import { GlassButton, toast } from "@/components/glass";

/** Share via Web Share API, fallback salin tautan. */
export function ShareButtons({ title }: { title: string }) {
  const locale = useLocale() as "id" | "en";
  const [copied, setCopied] = useState(false);

  const share = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title, url });
      } catch {
        /* dibatalkan user */
      }
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      toast.success(locale === "id" ? "Tautan tersalin!" : "Link copied!");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error(locale === "id" ? "Gagal menyalin" : "Copy failed");
    }
  };

  return (
    <GlassButton variant="ghost" size="sm" onClick={share}>
      {copied ? <Check size={15} /> : typeof navigator !== "undefined" && "share" in navigator ? <Share2 size={15} /> : <Link2 size={15} />}
      {locale === "id" ? "Bagikan" : "Share"}
    </GlassButton>
  );
}
