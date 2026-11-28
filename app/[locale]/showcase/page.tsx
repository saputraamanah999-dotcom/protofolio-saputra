import { setRequestLocale } from "next-intl/server";
import { ShowcaseClient } from "./showcase-client";

export const metadata = {
  title: "Liquid Glass UI Kit — Showcase",
  description: "Showcase komponen Liquid Glass: tombol, input, segmented control, sheet, toast, dan kartu kaca.",
};

export default async function ShowcasePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <ShowcaseClient />;
}
