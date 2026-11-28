"use client";

import { useCallback, useState } from "react";
import { ThemeProvider } from "next-themes";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { GlassToastViewport } from "@/components/glass";
import { SmoothScroll } from "@/components/site/SmoothScroll";
import { useDeviceTier, useFpsGuard } from "@/lib/device";

function DeviceEffects() {
  useDeviceTier();
  const downgrade = useCallback(() => {
    document.documentElement.dataset.tier = "lite";
    document.documentElement.style.setProperty("--glass-blur", "14px");
  }, []);
  useFpsGuard(downgrade);
  return null;
}

export function Providers({ children }: { children: React.ReactNode }) {
  const [client] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: { staleTime: 60_000, refetchOnWindowFocus: false, retry: 1 },
        },
      })
  );
  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
      <QueryClientProvider client={client}>
        <DeviceEffects />
        <SmoothScroll />
        {children}
        <GlassToastViewport />
      </QueryClientProvider>
    </ThemeProvider>
  );
}
