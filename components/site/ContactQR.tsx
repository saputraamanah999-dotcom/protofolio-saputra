"use client";

import { useState } from "react";
import { useLocale } from "next-intl";
import { QRCodeSVG } from "qrcode.react";
import { QrCode, Download } from "lucide-react";
import { GlassButton, GlassSheet } from "@/components/glass";
import type { Profile } from "@/lib/fields";

/** QR kontak + unduh vCard. */
export function ContactQR({ profile }: { profile: Profile }) {
  const locale = useLocale() as "id" | "en";
  const [open, setOpen] = useState(false);

  const vcard = [
    "BEGIN:VCARD",
    "VERSION:3.0",
    `FN:${profile.full_name}`,
    profile.email ? `EMAIL:${profile.email}` : "",
    profile.phone ? `TEL:${profile.phone}` : "",
    `ADR:;;;${profile.location_id};;;;`,
    "END:VCARD",
  ].filter(Boolean).join("\n");

  const downloadVCard = () => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([vcard], { type: "text/vcard" }));
    a.download = "saputra.vcf";
    a.click();
    URL.revokeObjectURL(a.href);
  };

  return (
    <>
      <GlassButton variant="ghost" className="w-full" onClick={() => setOpen(true)}>
        <QrCode size={17} />
        {locale === "id" ? "QR & vCard kontak" : "Contact QR & vCard"}
      </GlassButton>
      <GlassSheet open={open} onClose={() => setOpen(false)} title={profile.full_name} labelledBy="qr-title">
        <div className="flex flex-col items-center">
          <div className="rounded-3xl bg-white p-5 shadow-lg">
            <QRCodeSVG value={vcard} size={200} level="M" />
          </div>
          <p className="type-subhead mt-3 text-center text-[var(--ink-muted)]">
            {locale === "id" ? "Pindai untuk menyimpan kontak" : "Scan to save contact"}
          </p>
          <GlassButton variant="secondary" className="mt-4 w-full" onClick={downloadVCard}>
            <Download size={16} />
            {locale === "id" ? "Unduh vCard" : "Download vCard"}
          </GlassButton>
        </div>
      </GlassSheet>
    </>
  );
}
