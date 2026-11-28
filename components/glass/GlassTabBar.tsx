"use client";

import { Link, usePathname } from "@/i18n/navigation";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { vibrate } from "@/lib/device";

export interface TabBarItem {
  href: string;
  label: string;
  icon: React.ReactNode;
}

interface GlassTabBarProps {
  items: TabBarItem[];
}

/** iOS bottom tab bar (mobile only) with liquid active indicator. */
export function GlassTabBar({ items }: GlassTabBarProps) {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Navigasi bawah"
      className="fixed inset-x-3 bottom-3 z-[70] pb-safe md:hidden"
    >
      <div className="glass glass-strong mx-auto grid max-w-md grid-cols-5 rounded-full p-1.5">
        {items.map((item) => {
          const active = pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href + "/"));
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              onClick={() => vibrate(8)}
              className={cn(
                "relative flex flex-col items-center gap-0.5 rounded-full py-2 outline-none",
                active ? "text-violet-600 dark:text-violet-300" : "text-[var(--ink-faint)]"
              )}
            >
              {active && (
                <motion.span
                  layoutId="tabbar-blob"
                  transition={{ type: "spring", stiffness: 480, damping: 36 }}
                  className="absolute inset-0 rounded-full bg-[linear-gradient(135deg,rgba(124,58,237,0.22),rgba(45,212,191,0.18))] shadow-[inset_0_1px_0_rgba(255,255,255,0.5)]"
                />
              )}
              <span className="relative">{item.icon}</span>
              <span className="relative text-[10px] leading-none font-semibold">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
