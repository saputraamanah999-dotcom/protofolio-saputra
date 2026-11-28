"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useLocale } from "next-intl";
import { AnimatePresence, motion } from "framer-motion";
import { Send, Loader2 } from "lucide-react";
import { GlassSurface, GlassButton, GlassInput, GlassTextarea, toast } from "@/components/glass";
import { Reveal } from "@/components/motion/Reveal";
import { SectionHeading } from "./SectionHeading";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import type { GuestbookEntry } from "@/lib/fields";

const schema = z.object({
  name: z.string().min(2, "Nama minimal 2 huruf").max(60),
  message: z.string().min(3, "Pesan minimal 3 huruf").max(500),
  website: z.string().max(120).optional().or(z.literal("")),
  company: z.string().max(0).optional(), // honeypot
});
type Form = z.infer<typeof schema>;

const COLORS = ["#7c3aed", "#14b8a6", "#f59e0b", "#fb7185", "#4f46e5", "#10b981"];

/** Guestbook realtime: pesan baru (yang disetujui) muncul tanpa refresh. */
export function Guestbook({ initial, enabled = true }: { initial: GuestbookEntry[]; enabled?: boolean }) {
  const locale = useLocale() as "id" | "en";
  const [entries, setEntries] = useState(initial);
  const [sending, setSending] = useState(false);
  const { register, handleSubmit, reset, formState: { errors } } = useForm<Form>({
    resolver: zodResolver(schema),
  });

  useEffect(() => {
    setEntries(initial);
  }, [initial]);

  useEffect(() => {
    if (!isSupabaseConfigured()) return;
    const supabase = createClient();
    const ch = supabase
      .channel("guestbook-live")
      .on("postgres_changes", { event: "*", schema: "public", table: "guestbook" }, async () => {
        const { data } = await supabase
          .from("guestbook")
          .select("*")
          .eq("is_published", true)
          .is("deleted_at", null)
          .order("created_at", { ascending: false })
          .limit(50);
        if (data) setEntries(data);
      })
      .subscribe();
    return () => {
      supabase.removeChannel(ch);
    };
  }, []);

  if (!enabled) return null;

  const onSubmit = async (f: Form) => {
    if (f.company) return; // honeypot kena — diam-diam abaikan
    if (!isSupabaseConfigured()) {
      toast.error(locale === "id" ? "Belum terhubung" : "Not connected");
      return;
    }
    try {
      const last = Number(localStorage.getItem("gb-last") ?? 0);
      if (Date.now() - last < 60_000) {
        toast.info(locale === "id" ? "Santai…" : "Easy…", locale === "id" ? "Tunggu sebentar sebelum kirim lagi." : "Wait a moment before sending again.");
        return;
      }
    } catch {}
    setSending(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.from("guestbook").insert({
        name: f.name.trim(),
        message: f.message.trim(),
        website: f.website?.trim() || null,
        avatar_color: COLORS[Math.floor(Math.random() * COLORS.length)],
      });
      if (error) throw error;
      try {
        localStorage.setItem("gb-last", String(Date.now()));
      } catch {}
      reset();
      toast.success(
        locale === "id" ? "Pesan diterima!" : "Message received!",
        locale === "id" ? "Akan tampil setelah dimoderasi. Makasih!" : "It will appear after moderation. Thanks!"
      );
    } catch {
      toast.error(locale === "id" ? "Gagal mengirim" : "Failed to send");
    } finally {
      setSending(false);
    }
  };

  return (
    <section id="guestbook" className="mx-auto w-full max-w-6xl scroll-mt-28 px-5 py-20 sm:px-8 sm:py-28">
      <SectionHeading
        kicker={locale === "id" ? "Buku Tamu" : "Guestbook"}
        title={locale === "id" ? "Sapa saya!" : "Say hello!"}
        desc={locale === "id"
          ? "Tinggalkan pesan — yang sudah disetujui muncul di sini secara realtime."
          : "Leave a message — approved ones appear here in realtime."}
      />
      <div className="mt-8 grid gap-4 lg:grid-cols-[0.9fr_1.1fr]">
        <Reveal>
          <GlassSurface className="p-6 sm:p-7">
            <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-3">
              <GlassInput
                label={locale === "id" ? "Nama" : "Name"}
                placeholder={locale === "id" ? "Namamu siapa?" : "Your name?"}
                error={errors.name?.message}
                {...register("name")}
              />
              <GlassTextarea
                label={locale === "id" ? "Pesan" : "Message"}
                placeholder={locale === "id" ? "Halo dari Jakarta! Suka banget sama websitenya…" : "Hello from Jakarta! Love the website…"}
                rows={3}
                error={errors.message?.message}
                {...register("message")}
              />
              <GlassInput
                label={locale === "id" ? "Website (opsional)" : "Website (optional)"}
                placeholder="https://"
                inputMode="url"
                {...register("website")}
              />
              {/* honeypot anti-spam */}
              <input type="text" tabIndex={-1} autoComplete="off" aria-hidden
                className="absolute h-0 w-0 opacity-0" {...register("company")} />
              <GlassButton type="submit" disabled={sending} className="mt-1">
                {sending ? <Loader2 size={17} className="animate-spin" /> : <Send size={16} />}
                {locale === "id" ? "Kirim pesan" : "Send message"}
              </GlassButton>
            </form>
          </GlassSurface>
        </Reveal>

        <div className="flex max-h-[520px] flex-col gap-3 overflow-y-auto pr-1">
          <AnimatePresence initial={false}>
            {entries.map((e) => (
              <motion.div
                key={e.id}
                layout
                initial={{ opacity: 0, y: -18, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ type: "spring", stiffness: 260, damping: 26 }}
              >
                <GlassSurface variant="subtle" className="p-4 !rounded-[22px]">
                  <div className="flex items-center gap-2.5">
                    <span
                      className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-sm font-bold text-white"
                      style={{ background: `linear-gradient(135deg, ${e.avatar_color}, ${e.avatar_color}88)` }}
                    >
                      {e.name.charAt(0).toUpperCase()}
                    </span>
                    <div className="min-w-0">
                      <p className="type-subhead truncate font-bold">{e.name}</p>
                      <p className="type-caption text-[var(--ink-faint)]">
                        {new Intl.DateTimeFormat(locale === "id" ? "id-ID" : "en-US", {
                          day: "numeric", month: "short", year: "numeric",
                        }).format(new Date(e.created_at))}
                      </p>
                    </div>
                  </div>
                  <p className="type-callout mt-2">{e.message}</p>
                </GlassSurface>
              </motion.div>
            ))}
          </AnimatePresence>
          {entries.length === 0 && (
            <GlassSurface variant="subtle" className="p-8 text-center">
              <p className="type-callout text-[var(--ink-muted)]">
                {locale === "id"
                  ? "Belum ada pesan — jadilah yang pertama menulis!"
                  : "No messages yet — be the first to write!"}
              </p>
            </GlassSurface>
          )}
        </div>
      </div>
    </section>
  );
}
