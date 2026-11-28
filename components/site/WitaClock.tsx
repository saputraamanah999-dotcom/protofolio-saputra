"use client";

import { useEffect, useState } from "react";

/** Jam lokal Bali (WITA, Asia/Makassar) yang live tiap detik. */
export function WitaClock({ className }: { className?: string }) {
  const [time, setTime] = useState("--:--:--");
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("id-ID", {
      hour: "2-digit", minute: "2-digit", second: "2-digit",
      hour12: false, timeZone: "Asia/Makassar",
    });
    const tick = () => setTime(fmt.format(new Date()));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);
  return (
    <span className={className} suppressHydrationWarning>
      {time} WITA
    </span>
  );
}
