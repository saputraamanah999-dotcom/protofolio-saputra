import type { Metadata, Viewport } from "next";
import "@fontsource-variable/inter";
import "../globals.css";
import { Providers } from "../providers";
import { MeshBackground, LiquidFilterDefs } from "@/components/glass";

export const metadata: Metadata = {
  title: "Admin — I Komang Edi Saputra",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f4f2ec" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0a12" },
  ],
};

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" suppressHydrationWarning>
      <body>
        <Providers>
          <LiquidFilterDefs />
          <MeshBackground density="calm" />
          <main className="relative min-h-dvh">{children}</main>
        </Providers>
      </body>
    </html>
  );
}
