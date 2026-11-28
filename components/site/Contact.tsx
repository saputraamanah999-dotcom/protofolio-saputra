"use client";

import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useLocale } from "next-intl";
import { Turnstile, type TurnstileInstance } from "@marsidev/react-turnstile";
import { Send, Loader2, Copy, Check, Mail, MessageCircle } from "lucide-react";
import { GlassSurface, GlassButton, GlassInput, GlassTextarea, toast } from "@/components/glass";
import { Reveal } from "@/components/motion/Reveal";
import { SectionHeading } from "./SectionHeading";
import { WitaClock } from "./WitaClock";
import { ContactQR } from "./ContactQR";
import type { Profile, SocialLink } from "@/lib/fields";

const schema = z.object({
  name: z.string().min(2, "Nama minimal 2 huruf").max(100),
  email: z.string().email("Email tidak valid").max(160),
  subject: z.string().max(200).optional().or(z.literal("")),
  message: z.string().min(10, "Pesan minimal 10 huruf").max(5000),
  company: z.string().max(0).optional(), // honeypot
});
type Form = z.infer<typeof schema>;

/** Contact: form validasi + Turnstile + tombol langsung + salin email. */
export function Contact({ profile, socials }: { profile: Profile; socials: SocialLink[] }) {
  const locale = useLocale() as "id" | "en";
  const [sending, setSending] = useState(false);
  const [copied, setCopied] = useState(false);
  const [token, setToken] = useState<string | null>(null);
  const turnstileRef = useRef<TurnstileInstance>(null);
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

  const { register, handleSubmit, reset, setValue, formState: { errors } } = useForm<Form>({
    resolver: zodResolver(schema),
  });

  // Prefill subjek dari ?service=
  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get("service");
    if (q) setValue("subject", locale === "id" ? `Proyek: ${q}` : `Project: ${q}`);
  }, [setValue, locale]);

  const wa = socials.find((s) => s.platform === "whatsapp");
  const waUrl = wa
    ? `${wa.url}?text=${encodeURIComponent(locale === "id" ? "Halo Saputra! Saya mau diskusi proyek." : "Hi Saputra! I'd like to discuss a project.")}`
    : null;

  const copyEmail = async () => {
    if (!profile.email) return;
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      toast.success(locale === "id" ? "Email tersalin!" : "Email copied!");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error(locale === "id" ? "Gagal menyalin" : "Copy failed");
    }
  };

  const onSubmit = async (f: Form) => {
    if (f.company) return;
    if (siteKey && !token) {
      toast.info(locale === "id" ? "Verifikasi dulu" : "Verify first");
      return;
    }
    setSending(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: f.name.trim(),
          email: f.email.trim(),
          subject: f.subject?.trim() || "",
          message: f.message.trim(),
          turnstileToken: token,
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || "failed");
      reset();
      setToken(null);
      turnstileRef.current?.reset();
      toast.success(
        locale === "id" ? "Pesan terkirim!" : "Message sent!",
        locale === "id" ? "Saya balas maksimal 1×24 jam." : "I'll reply within 24 hours."
      );
    } catch {
      toast.error(locale === "id" ? "Gagal mengirim" : "Failed to send");
    } finally {
      setSending(false);
    }
  };

  return (
    <section id="contact" className="mx-auto w-full max-w-6xl scroll-mt-28 px-5 py-20 sm:px-8 sm:py-28">
      <SectionHeading
        kicker={locale === "id" ? "Kontak" : "Contact"}
        title={locale === "id" ? "Wujudkan idemu." : "Let's build it."}
        desc={locale === "id"
          ? "Ceritakan proyekmu — balasan maksimal 1×24 jam di hari kerja."
          : "Tell me about your project — replies within 24 hours on workdays."}
      />
      <div className="mt-8 grid gap-4 lg:grid-cols-[1fr_1.1fr]">
        <Reveal>
          <GlassSurface variant="holo" className="flex h-full flex-col p-6 sm:p-8">
            <p className="type-subhead font-bold tracking-[0.15em] uppercase opacity-60">
              {locale === "id" ? "Jalur cepat" : "Quick lines"}
            </p>
            <div className="mt-4 flex flex-col gap-3">
              {profile.email && (
                <div className="glass glass-subtle flex items-center gap-3 rounded-full p-2 pr-2 pl-5">
                  <Mail size={18} className="shrink-0 text-violet-600 dark:text-violet-300" />
                  <span className="type-subhead min-w-0 flex-1 truncate font-semibold">{profile.email}</span>
                  <button
                    type="button"
                    onClick={copyEmail}
                    aria-label={locale === "id" ? "Salin email" : "Copy email"}
                    className="haptic grid h-10 w-10 shrink-0 place-items-center rounded-full bg-violet-500/20 text-violet-700 dark:text-violet-200"
                  >
                    {copied ? <Check size={17} /> : <Copy size={17} />}
                  </button>
                </div>
              )}
              {waUrl && (
                <a href={waUrl} target="_blank" rel="noopener noreferrer">
                  <GlassButton variant="secondary" className="w-full">
                    <MessageCircle size={17} />
                    WhatsApp
                  </GlassButton>
                </a>
              )}
              {profile.email && (
                <a href={`mailto:${profile.email}?subject=${encodeURIComponent(locale === "id" ? "Diskusi proyek" : "Project inquiry")}`}>
                  <GlassButton variant="ghost" className="w-full">
                    <Mail size={17} />
                    {locale === "id" ? "Kirim via aplikasi email" : "Send via mail app"}
                  </GlassButton>
                </a>
              )}
              <ContactQR profile={profile} />
            </div>
            <div className="mt-auto pt-6">
              <p className="type-footnote text-[var(--ink-muted)]">
                {locale === "id" ? "Waktu lokal Bali sekarang:" : "Local Bali time:"}
              </p>
              <p className="type-title-1 font-bold tabular-nums">
                <WitaClock />
              </p>
            </div>
          </GlassSurface>
        </Reveal>

        <Reveal index={1}>
          <GlassSurface className="p-6 sm:p-8">
            <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-3">
              <div className="grid gap-3 sm:grid-cols-2">
                <GlassInput label={locale === "id" ? "Nama" : "Name"} placeholder="Namamu"
                  error={errors.name?.message} {...register("name")} />
                <GlassInput label="Email" placeholder="kamu@email.com" type="email" inputMode="email"
                  error={errors.email?.message} {...register("email")} />
              </div>
              <GlassInput label={`${locale === "id" ? "Subjek" : "Subject"} (${locale === "id" ? "opsional" : "optional"})`}
                placeholder={locale === "id" ? "Mau bikin apa?" : "What to build?"}
                error={errors.subject?.message} {...register("subject")} />
              <GlassTextarea label={locale === "id" ? "Pesan" : "Message"}
                placeholder={locale === "id" ? "Ceritakan kebutuhan, timeline, dan budget kasarmu…" : "Tell me your needs, timeline, and rough budget…"}
                rows={5} error={errors.message?.message} {...register("message")} />
              <input type="text" tabIndex={-1} autoComplete="off" aria-hidden
                className="absolute h-0 w-0 opacity-0" {...register("company")} />
              {siteKey && (
                <div className="flex justify-center">
                  <Turnstile
                    ref={turnstileRef}
                    siteKey={siteKey}
                    onSuccess={setToken}
                    onExpire={() => setToken(null)}
                    options={{ theme: "auto", size: "flexible" }}
                  />
                </div>
              )}
              <GlassButton type="submit" size="lg" disabled={sending} className="mt-1">
                {sending ? <Loader2 size={18} className="animate-spin" /> : <Send size={17} />}
                {locale === "id" ? "Kirim pesan" : "Send message"}
              </GlassButton>
            </form>
          </GlassSurface>
        </Reveal>
      </div>
    </section>
  );
}
