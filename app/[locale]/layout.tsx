import type { CSSProperties, ReactNode } from "react";
import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { NextIntlClientProvider, hasLocale } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import "@fontsource-variable/inter";
import "../globals.css";
import { routing } from "@/i18n/routing";
import { Providers } from "../providers";
import { MeshBackground, LiquidFilterDefs } from "@/components/glass";
import { SiteChrome } from "@/components/site/SiteChrome";
import { CustomCursor } from "@/components/site/CustomCursor";
import { CommandPalette } from "@/components/site/CommandPalette";
import { SWRegister } from "@/components/site/SWRegister";
import { InstallPrompt } from "@/components/site/InstallPrompt";
import { EasterEgg } from "@/components/site/EasterEgg";
import { getSiteSettings, getThemeSettings, getProfile, getProjects, getBlogPosts } from "@/lib/content";
import { pick, type Locale, type SiteSettings, type ThemeSettings, type Profile, type Project, type BlogPost } from "@/lib/fields";

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f4f2ec" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0a12" },
  ],
};

/** Metadata dinamis dari pengaturan situs + SEO lengkap per locale. */
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const loc = (hasLocale(routing.locales, locale) ? locale : "id") as Locale;
  const s = await getSiteSettings().catch(() => null);
  const title = s ? pick(s, "site_title", loc) : "I Komang Edi Saputra — Full-Stack Developer";
  const description = s
    ? pick(s, "site_description", loc)
    : "Portofolio I Komang Edi Saputra — Full-Stack & Creative Developer dari Bali.";
  const ogImage = s?.og_image_url || `${SITE_URL}/icons/icon-512.png`;
  const path = loc === "id" ? "/" : "/en";

  return {
    metadataBase: new URL(SITE_URL),
    title: { default: title, template: `%s · ${title.split("—")[0].trim()}` },
    description,
    alternates: {
      canonical: path,
      languages: { id: "/", en: "/en" },
    },
    manifest: "/manifest.webmanifest",
    icons: {
      icon: [
        { url: "/favicon.ico" },
        { url: "/icons/favicon-32.png", sizes: "32x32", type: "image/png" },
        { url: "/icons/favicon-16.png", sizes: "16x16", type: "image/png" },
      ],
      apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180" }],
    },
    appleWebApp: {
      capable: true,
      statusBarStyle: "black-translucent",
      title: "Saputra",
    },
    openGraph: {
      type: "website",
      locale: loc === "id" ? "id_ID" : "en_US",
      alternateLocale: loc === "id" ? "en_US" : "id_ID",
      url: path,
      siteName: title,
      title,
      description,
      images: [{ url: ogImage, width: 1200, height: 630 }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage],
    },
    robots: { index: true, follow: true },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const loc = locale as Locale;

  const [settings, theme, profile, projects, posts]: [
    SiteSettings | null, ThemeSettings | null, Profile | null, Project[], BlogPost[],
  ] = await Promise.all([
    getSiteSettings().catch(() => null),
    getThemeSettings().catch(() => null),
    getProfile().catch(() => null),
    getProjects().catch(() => []),
    getBlogPosts().catch(() => []),
  ]);

  // Terapkan theme editor langsung sebagai CSS variables
  const themeStyle = {
    "--color-accent-1": theme?.accent_1,
    "--color-accent-2": theme?.accent_2,
    "--color-accent-3": theme?.accent_3,
    "--color-accent-4": theme?.accent_4,
    "--glass-blur": theme ? `${theme.glass_blur}px` : undefined,
    "--glass-saturate": theme ? `${theme.glass_saturate}%` : undefined,
  } as CSSProperties;

  return (
    <html lang={locale} suppressHydrationWarning>
      <body style={themeStyle} className={theme?.reduce_transparency ? "reduce-transparency" : undefined}>
        {theme?.custom_css ? <style dangerouslySetInnerHTML={{ __html: theme.custom_css }} /> : null}
        <NextIntlClientProvider>
          <Providers defaultTheme={theme?.default_mode ?? "system"}>
            <LiquidFilterDefs />
            <MeshBackground />
            <CustomCursor enabled={settings?.feature_cursor !== false} />
            <SiteChrome />
            <main className="relative min-h-dvh">{children}</main>
            <CommandPalette
              lang={loc}
              email={profile?.email ?? ""}
              projects={projects.map((p) => ({ title: pick(p, "title", loc), slug: p.slug }))}
              posts={posts.map((p) => ({ title: pick(p, "title", loc), slug: p.slug }))}
            />
            <InstallPrompt lang={loc} />
            <EasterEgg lang={loc} />
            <SWRegister />
          </Providers>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
