import { setRequestLocale } from "next-intl/server";
import { getHomeContent } from "@/lib/content";
import { Hero } from "@/components/site/Hero";
import { Intro } from "@/components/site/Intro";
import { ScrollProgress } from "@/components/site/ScrollProgress";
import { Tracker } from "@/components/site/Tracker";
import { About } from "@/components/site/About";
import { Skills } from "@/components/site/Skills";
import { Projects } from "@/components/site/Projects";
import { Experience } from "@/components/site/Experience";
import { Services } from "@/components/site/Services";
import { Testimonials } from "@/components/site/Testimonials";
import { Certificates } from "@/components/site/Certificates";
import { Blog } from "@/components/site/Blog";
import { Gallery } from "@/components/site/Gallery";
import { Guestbook } from "@/components/site/Guestbook";
import { Contact } from "@/components/site/Contact";
import { Footer } from "@/components/site/Footer";

export const revalidate = 60;

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const c = await getHomeContent();

  return (
    <>
      <Intro enabled={c.settings.feature_intro} />
      <ScrollProgress />
      {c.settings.analytics_enabled && <Tracker />}
      <Hero profile={c.profile} />
      <About
        profile={c.profile}
        stats={{ projects: c.projects.length, skills: c.skills.length, posts: c.posts.length }}
      />
      <Skills skills={c.skills} />
      <Projects projects={c.projects} limit={6} />
      <Experience experiences={c.experiences} education={c.education} />
      <Services services={c.services} />
      <Testimonials testimonials={c.testimonials} />
      <Certificates certificates={c.certificates} />
      {c.settings.feature_blog && <Blog posts={c.posts} />}
      {c.settings.feature_gallery && <Gallery items={c.gallery} />}
      {c.settings.feature_guestbook && <Guestbook initial={c.guestbook} />}
      <Contact profile={c.profile} socials={c.socials} />
      <Footer profile={c.profile} socials={c.socials} />
    </>
  );
}
