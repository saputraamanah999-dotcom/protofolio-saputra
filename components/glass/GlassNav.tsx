"use client";

import { useEffect, useState } from "react";
import { Link, usePathname } from "@/i18n/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, ArrowUpRight, Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "./ThemeToggle";
import { GlassButton } from "./GlassButton";
import { GlassSheet } from "./GlassSheet";

export interface NavLink {
  href: string;
  label: string;
}

interface GlassNavProps {
  links: NavLink[];
  ctaLabel: string;
  ctaHref: string;
  brand: string;
  onLocaleChange?: (locale: string) => void;
  locale?: string;
  locales?: string[];
  onSearch?: () => void;
}

/** Floating glass capsule navbar (Dynamic-Island-like), compacts on scroll. */
export function GlassNav({ links, ctaLabel, ctaHref, brand, onLocaleChange, locale, locales, onSearch }: GlassNavProps) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  return (
    <>
      <motion.header
        initial={{ y: -70, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ type: "spring", stiffness: 160, damping: 22, delay: 0.15 }}
        className="fixed inset-x-0 top-0 z-[70] flex justify-center px-3 pt-safe sm:px-6"
      >
        <div className="mt-3 w-full max-w-5xl">
          <nav
            aria-label="Navigasi utama"
            className={cn(
              "glass flex items-center gap-2 rounded-full py-2 pr-2 pl-5 transition-all duration-500",
              scrolled ? "glass-strong py-1.5 shadow-lg" : "py-2.5"
            )}
          >
            <Link
              href="/"
              className="type-headline mr-auto tracking-tight"
              aria-label={`${brand} — beranda`}
            >
              {brand}
              <span className="text-gradient">.</span>
            </Link>

            <ul className="hidden items-center gap-1 lg:flex">
              {links.map((l) => {
                const active = pathname === l.href;
                return (
                  <li key={l.href}>
                    <Link
                      href={l.href}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "type-subhead relative rounded-full px-3.5 py-2 font-medium transition-colors",
                        active ? "text-[var(--ink)]" : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
                      )}
                    >
                      {active && (
                        <motion.span
                          layoutId="nav-pill"
                          transition={{ type: "spring", stiffness: 420, damping: 34 }}
                          className="absolute inset-0 rounded-full bg-white/45 shadow-[inset_0_1px_0_rgba(255,255,255,0.7)] dark:bg-white/12"
                        />
                      )}
                      <span className="relative">{l.label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>

            <div className="hidden items-center gap-2 lg:flex">
              {onLocaleChange && locales && (
                <div className="flex items-center rounded-full border border-white/30 bg-white/20 p-1 text-[12px] font-bold dark:bg-white/8">
                  {locales.map((l) => (
                    <button
                      key={l}
                      type="button"
                      onClick={() => onLocaleChange(l)}
                      aria-pressed={locale === l}
                      className={cn(
                        "haptic rounded-full px-2.5 py-1 uppercase transition",
                        locale === l
                          ? "bg-white/70 text-slate-900 shadow dark:bg-white/20 dark:text-white"
                          : "text-[var(--ink-faint)]"
                      )}
                    >
                      {l}
                    </button>
                  ))}
                </div>
              )}
              {onSearch && (
                <button
                  type="button"
                  onClick={onSearch}
                  aria-label="Cari (Ctrl+K)"
                  className="haptic flex h-10 items-center gap-1.5 rounded-full border border-white/30 bg-[rgba(255,255,255,0.25)] px-3 text-[var(--ink-muted)] dark:bg-[rgba(255,255,255,0.08)]"
                >
                  <Search size={16} />
                  <kbd className="type-caption rounded-md bg-black/8 px-1.5 py-0.5 font-mono dark:bg-white/12">⌘K</kbd>
                </button>
              )}
              <ThemeToggle />
              <Link href={ctaHref}>
                <GlassButton size="sm" shine={false}>
                  {ctaLabel}
                  <ArrowUpRight size={15} />
                </GlassButton>
              </Link>
            </div>

            {/* mobile: search + theme + burger */}
            <div className="flex items-center gap-2 lg:hidden">
              {onSearch && (
                <button
                  type="button"
                  onClick={onSearch}
                  aria-label="Cari"
                  className="haptic grid h-10 w-10 place-items-center rounded-full border border-white/30 bg-[rgba(255,255,255,0.25)] dark:bg-[rgba(255,255,255,0.08)]"
                >
                  <Search size={17} />
                </button>
              )}
              <ThemeToggle />
              <button
                type="button"
                onClick={() => setMenuOpen(true)}
                aria-label="Buka menu"
                aria-expanded={menuOpen}
                className="haptic grid h-10 w-10 place-items-center rounded-full border border-white/30 bg-[rgba(255,255,255,0.25)] dark:bg-[rgba(255,255,255,0.08)]"
              >
                <Menu size={18} />
              </button>
            </div>
          </nav>
        </div>
      </motion.header>

      {/* mobile menu bottom sheet */}
      <GlassSheet open={menuOpen} onClose={() => setMenuOpen(false)} title={brand} labelledBy="menu-title">
        <nav aria-label="Menu seluler">
          <ul className="flex flex-col gap-1">
            <AnimatePresence>
              {links.map((l, i) => (
                <motion.li
                  key={l.href}
                  initial={{ opacity: 0, x: -18 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.05 + i * 0.05 }}
                >
                  <Link
                    href={l.href}
                    onClick={() => setMenuOpen(false)}
                    className={cn(
                      "type-title-2 flex items-center justify-between rounded-2xl px-3 py-2.5 transition hover:bg-white/30 dark:hover:bg-white/8",
                      pathname === l.href && "text-gradient"
                    )}
                  >
                    {l.label}
                    <ArrowUpRight size={20} className="opacity-40" />
                  </Link>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
          <div className="mt-4 flex items-center gap-2">
            {onLocaleChange && locales && (
              <div className="flex flex-1 items-center justify-center gap-2">
                {locales.map((l) => (
                  <button
                    key={l}
                    type="button"
                    onClick={() => onLocaleChange(l)}
                    aria-pressed={locale === l}
                    className={cn(
                      "haptic type-subhead flex-1 rounded-full border border-white/30 py-2.5 font-bold uppercase",
                      locale === l ? "bg-violet-500/25 text-violet-600 dark:text-violet-300" : "text-[var(--ink-faint)]"
                    )}
                  >
                    {l === "id" ? "Indonesia" : "English"}
                  </button>
                ))}
              </div>
            )}
          </div>
          <Link href={ctaHref} onClick={() => setMenuOpen(false)} className="mt-3 block">
            <GlassButton size="lg" className="w-full">
              {ctaLabel}
              <ArrowUpRight size={18} />
            </GlassButton>
          </Link>
        </nav>
      </GlassSheet>
    </>
  );
}
