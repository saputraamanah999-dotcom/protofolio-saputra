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
import { getSiteSettings } from "@/lib/content";

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f4f2ec" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0a12" },
  ],
};

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: {
    default: "I Komang Edi Saputra — Full-Stack Developer",
    template: "%s · I Komang Edi Saputra",
  },
  description:
    "Portofolio I Komang Edi Saputra — Full-Stack & Creative Developer dari Bali. Aplikasi web cepat, cantik, dan bermakna.",
};

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const settings = await getSiteSettings().catch(() => null);

  return (
    <html lang={locale} suppressHydrationWarning>
      <body>
        <NextIntlClientProvider>
          <Providers>
            <LiquidFilterDefs />
            <MeshBackground />
            <CustomCursor enabled={settings?.feature_cursor !== false} />
            <SiteChrome />
            <main className="relative min-h-dvh">{children}</main>
          </Providers>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
