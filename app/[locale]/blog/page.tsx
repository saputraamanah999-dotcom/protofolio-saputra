import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { getBlogPosts, getProfile, getSocialLinks } from "@/lib/content";
import { BlogIndex } from "./blog-index";
import { ScrollProgress } from "@/components/site/ScrollProgress";
import { Tracker } from "@/components/site/Tracker";
import { Footer } from "@/components/site/Footer";

export const revalidate = 60;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return {
    title: locale === "id" ? "Catatan — Blog" : "Notes — Blog",
    description:
      locale === "id"
        ? "Tulisan I Komang Edi Saputra tentang web development dan desain."
        : "Writings by I Komang Edi Saputra on web development and design.",
  };
}

export default async function BlogPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [posts, profile, socials] = await Promise.all([getBlogPosts(), getProfile(), getSocialLinks()]);
  return (
    <>
      <ScrollProgress />
      <Tracker />
      <BlogIndex posts={posts} />
      <Footer profile={profile} socials={socials} />
    </>
  );
}
