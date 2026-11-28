"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { KeyRound, MailOpen, Loader2, ShieldCheck, TriangleAlert } from "lucide-react";
import { GlassSurface, GlassButton, GlassInput, GlassTabs, toast } from "@/components/glass";
import { createClient } from "@/lib/supabase/client";
import { logLogin } from "@/lib/admin/actions";

const schema = z.object({
  email: z.string().email("Email tidak valid"),
  password: z.string().min(1, "Isi kata sandi").optional().or(z.literal("")),
});

const ERRORS: Record<string, string> = {
  forbidden: "Akun ini bukan admin. Hubungi pemilik situs.",
  exchange: "Tautan login kedaluwarsa. Minta yang baru.",
  idle: "Kamu keluar otomatis karena tidak aktif.",
  config: "Supabase belum dikonfigurasi.",
  nouser: "Gagal membaca sesi. Coba lagi.",
  nocode: "Tautan login tidak valid.",
};

/** Login admin: kata sandi atau magic link. Cooldown anti-brute-force. */
export function LoginForm({ error, nextPath, sent }: { error?: string; nextPath?: string; sent?: string }) {
  const router = useRouter();
  const [mode, setMode] = useState("password");
  const [loading, setLoading] = useState(false);
  const [fails, setFails] = useState(0);
  const [cooldownUntil, setCooldownUntil] = useState(0);
  const { register, handleSubmit, formState: { errors } } = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
  });

  const checkCooldown = () => {
    if (Date.now() < cooldownUntil) {
      const s = Math.ceil((cooldownUntil - Date.now()) / 1000);
      toast.error("Terlalu sering mencoba", `Tunggu ${s} detik.`);
      return false;
    }
    return true;
  };
  const registerFail = () => {
    const f = fails + 1;
    setFails(f);
    if (f >= 5) {
      setCooldownUntil(Date.now() + 60_000);
      setFails(0);
      toast.error("Terlalu sering gagal", "Tunggu 60 detik sebelum mencoba lagi.");
    }
  };

  const afterLogin = async (userId: string, email: string) => {
    // Verifikasi role admin
    const supabase = createClient();
    const { data } = await supabase.from("admin_users").select("role").eq("user_id", userId).single();
    if (!data) {
      await supabase.auth.signOut();
      toast.error("Akses ditolak", "Akun ini bukan admin.");
      return;
    }
    await logLogin(email).catch(() => {});
    toast.success("Selamat datang!", email);
    router.replace(nextPath || "/admin");
    router.refresh();
  };

  const onPassword = async (f: z.infer<typeof schema>) => {
    if (!checkCooldown()) return;
    if (!f.password) {
      toast.info("Isi kata sandi dulu");
      return;
    }
    setLoading(true);
    try {
      const supabase = createClient();
      const { data, error } = await supabase.auth.signInWithPassword({
        email: f.email.trim(),
        password: f.password,
      });
      if (error || !data.user) throw new Error(error?.message || "login gagal");
      setFails(0);
      await afterLogin(data.user.id, data.user.email ?? f.email);
    } catch (e) {
      registerFail();
      toast.error("Login gagal", e instanceof Error ? e.message : "Periksa email & kata sandi.");
    } finally {
      setLoading(false);
    }
  };

  const onMagic = async (f: z.infer<typeof schema>) => {
    if (!checkCooldown()) return;
    setLoading(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithOtp({
        email: f.email.trim(),
        options: { emailRedirectTo: `${window.location.origin}/admin/callback?next=${encodeURIComponent(nextPath || "/admin")}` },
      });
      if (error) throw error;
      router.replace("/admin/login?sent=1");
      toast.success("Tautan terkirim!", "Cek inbox email kamu.");
    } catch {
      registerFail();
      toast.error("Gagal mengirim tautan");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md items-center px-5 py-16">
      <GlassSurface variant="strong" className="w-full p-6 sm:p-8">
        <div className="flex items-center gap-3">
          <span className="grid h-12 w-12 place-items-center rounded-2xl bg-[linear-gradient(135deg,#6366f1,#14b8a6)] text-white">
            <ShieldCheck size={24} />
          </span>
          <div>
            <h1 className="type-title-2 tracking-tight">Admin Login</h1>
            <p className="type-footnote text-[var(--ink-muted)]">Area khusus pengelola situs</p>
          </div>
        </div>

        {error && ERRORS[error] && (
          <p role="alert" className="type-subhead mt-4 flex items-start gap-2 rounded-2xl bg-rose-500/12 p-3.5 font-medium text-rose-600 dark:text-rose-300">
            <TriangleAlert size={17} className="mt-0.5 shrink-0" />
            {ERRORS[error]}
          </p>
        )}
        {sent && (
          <p role="status" className="type-subhead mt-4 rounded-2xl bg-emerald-500/12 p-3.5 font-medium text-emerald-600 dark:text-emerald-300">
            Tautan login terkirim! Cek inbox (dan folder spam) email kamu.
          </p>
        )}

        <div className="mt-5">
          <GlassTabs
            id="login-mode"
            value={mode}
            onChange={setMode}
            items={[
              { value: "password", label: "Kata sandi", icon: <KeyRound size={15} /> },
              { value: "magic", label: "Magic link", icon: <MailOpen size={15} /> },
            ]}
            className="w-full [&>button]:flex-1"
          />
        </div>

        <form onSubmit={handleSubmit(mode === "password" ? onPassword : onMagic)} className="mt-4 flex flex-col gap-3">
          <GlassInput label="Email" type="email" inputMode="email" autoComplete="email"
            placeholder="kamu@email.com" error={errors.email?.message} {...register("email")} />
          {mode === "password" && (
            <GlassInput label="Kata sandi" type="password" autoComplete="current-password"
              placeholder="••••••••" error={errors.password?.message} {...register("password")} />
          )}
          <GlassButton type="submit" size="lg" disabled={loading} className="mt-1 w-full">
            {loading && <Loader2 size={18} className="animate-spin" />}
            {mode === "password" ? "Masuk" : "Kirim magic link"}
          </GlassButton>
        </form>
        <p className="type-caption mt-4 text-center text-[var(--ink-faint)]">
          Login tercatat (waktu, perangkat & IP) demi keamanan.
        </p>
      </GlassSurface>
    </div>
  );
}
