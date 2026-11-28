import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { getProjects, getProfile, getSocialLinks } from "@/lib/content";
import { Projects } from "@/components/site/Projects";
import { ScrollProgress } from "@/components/site/ScrollProgress";
import { Tracker } from "@/components/site/Tracker";
import { Footer } from "@/components/site/Footer";

export const revalidate = 60;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return {
    title: locale === "id" ? "Karya — Proyek Pilihan" : "Work — Selected Projects",
    description:
      locale === "id"
        ? "Proyek pilihan I Komang Edi Saputra dengan studi kasus lengkap."
        : "Selected projects by I Komang Edi Saputra with full case studies.",
  };
}

export default async function ProjectsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [projects, profile, socials] = await Promise.all([getProjects(), getProfile(), getSocialLinks()]);
  return (
    <>
      <ScrollProgress />
      <Tracker />
      <div className="pt-24">
        <Projects projects={projects} />
      </div>
      <Footer profile={profile} socials={socials} />
    </>
  );
}
