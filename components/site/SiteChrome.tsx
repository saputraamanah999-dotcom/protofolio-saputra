"use client";

import { useLocale, useTranslations } from "next-intl";
import { Home, FolderKanban, Briefcase, NotebookPen, Mail } from "lucide-react";
import { GlassNav, GlassTabBar } from "@/components/glass";
import { useRouter, usePathname } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";

export function SiteChrome() {
  const t = useTranslations();
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();

  const links = [
    { href: "/#about", label: t("nav.about") },
    { href: "/#projects", label: t("nav.projects") },
    { href: "/#experience", label: t("nav.experience") },
    { href: "/#blog", label: t("nav.blog") },
    { href: "/#contact", label: t("nav.contact") },
  ];

  const tabs = [
    { href: "/", label: "Home", icon: <Home size={21} strokeWidth={1.75} /> },
    { href: "/#projects", label: t("nav.projects"), icon: <FolderKanban size={21} strokeWidth={1.75} /> },
    { href: "/#experience", label: t("nav.experience"), icon: <Briefcase size={21} strokeWidth={1.75} /> },
    { href: "/#blog", label: t("nav.blog"), icon: <NotebookPen size={21} strokeWidth={1.75} /> },
    { href: "/#contact", label: t("nav.contact"), icon: <Mail size={21} strokeWidth={1.75} /> },
  ];

  return (
    <>
      <GlassNav
        brand={t("brand")}
        links={links}
        ctaLabel={t("nav.cta")}
        ctaHref="/#contact"
        locale={locale}
        locales={[...routing.locales]}
        onLocaleChange={(next) => router.replace(pathname, { locale: next })}
        onSearch={() => document.dispatchEvent(new Event("open-palette"))}
      />
      <GlassTabBar items={tabs} />
    </>
  );
}
