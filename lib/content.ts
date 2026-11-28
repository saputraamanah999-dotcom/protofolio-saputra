import { createStaticClient } from "@/lib/supabase/static";
import type { Database } from "@/lib/supabase/database.types";
import { fallbackContent } from "./fallback";
import type {
  BlogPost, Certificate, Education, Experience, GalleryItem, GuestbookEntry,
  Profile, Project, Service, SiteSettings, Skill, SkillCategory, SocialLink, Testimonial,
  ThemeSettings,
} from "./fields";

export type {
  BlogPost, Certificate, Education, Experience, GalleryItem, GuestbookEntry,
  Profile, Project, Service, SiteSettings, Skill, SkillCategory, SocialLink, Testimonial,
  ThemeSettings,
};

type TableName = keyof Database["public"]["Tables"];

async function safeQuery<T>(fn: () => PromiseLike<{ data: T | null; error: unknown }>): Promise<T | null> {
  try {
    const { data, error } = await fn();
    if (error) return null;
    return data;
  } catch {
    return null;
  }
}

/** Daftar published dari tabel apa pun, dengan fallback bila DB tak terjangkau. */
async function list<T>(table: TableName, orderBy = "sort_order"): Promise<T[]> {
  const supabase = createStaticClient();
  if (!supabase) return (fallbackContent[table as keyof typeof fallbackContent] ?? []) as T[];
  const data = await safeQuery<T[]>(async () => {
    const res = await supabase
      .from(table)
      .select("*")
      .eq("is_published", true)
      .is("deleted_at", null)
      .order(orderBy, { ascending: true })
      .returns<T[]>();
    return res;
  });
  if (data) return data;
  return (fallbackContent[table as keyof typeof fallbackContent] ?? []) as T[];
}

export async function getProfile(): Promise<Profile> {
  const supabase = createStaticClient();
  if (!supabase) return fallbackContent.profiles[0];
  const data = await safeQuery<Profile>(async () =>
    supabase.from("profiles").select("*").eq("slug", "eddi-saputra").single()
  );
  return data ?? fallbackContent.profiles[0];
}

export async function getSiteSettings(): Promise<SiteSettings> {
  const supabase = createStaticClient();
  if (!supabase) return fallbackContent.site_settings;
  const data = await safeQuery<SiteSettings>(async () =>
    supabase.from("site_settings").select("*").eq("id", "main").single()
  );
  return data ?? fallbackContent.site_settings;
}

export async function getThemeSettings(): Promise<ThemeSettings> {
  const supabase = createStaticClient();
  if (!supabase) return fallbackContent.theme_settings;
  const data = await safeQuery<ThemeSettings>(async () =>
    supabase.from("theme_settings").select("*").eq("id", "main").single()
  );
  return data ?? fallbackContent.theme_settings;
}

export async function getProjects(): Promise<Project[]> {
  return list<Project>("projects");
}

export async function getProjectBySlug(slug: string): Promise<Project | null> {
  const supabase = createStaticClient();
  if (!supabase) return fallbackContent.projects.find((p) => p.slug === slug) ?? null;
  const data = await safeQuery<Project>(async () =>
    supabase
      .from("projects")
      .select("*")
      .eq("slug", slug)
      .eq("is_published", true)
      .eq("is_private", false)
      .is("deleted_at", null)
      .single()
  );
  if (data) return data;
  return fallbackContent.projects.find((p) => p.slug === slug) ?? null;
}

export async function getSkills(): Promise<(Skill & { category: SkillCategory | null })[]> {
  const supabase = createStaticClient();
  if (!supabase) return fallbackContent.skills.map((s) => ({
    ...s,
    category: fallbackContent.skill_categories.find((c) => c.id === s.category_id) ?? null,
  }));
  const data = await safeQuery<(Skill & { category: SkillCategory | null })[]>(async () =>
    // @ts-expect-error join shape
    supabase
      .from("skills")
      .select("*, category:skill_categories(*)")
      .eq("is_published", true)
      .is("deleted_at", null)
      .order("sort_order")
  );
  if (data) return data;
  return fallbackContent.skills.map((s) => ({
    ...s,
    category: fallbackContent.skill_categories.find((c) => c.id === s.category_id) ?? null,
  }));
}

export async function getExperiences(): Promise<Experience[]> {
  const supabase = createStaticClient();
  if (!supabase) return [];
  const data = await safeQuery<Experience[]>(async () =>
    supabase
      .from("experiences")
      .select("*")
      .eq("is_published", true)
      .is("deleted_at", null)
      .order("start_date", { ascending: false, nullsFirst: false })
  );
  return data ?? [];
}

export async function getEducation(): Promise<Education[]> {
  const supabase = createStaticClient();
  if (!supabase) return [];
  const data = await safeQuery<Education[]>(async () =>
    supabase
      .from("education")
      .select("*")
      .eq("is_published", true)
      .is("deleted_at", null)
      .order("start_year", { ascending: false, nullsFirst: false })
  );
  return data ?? [];
}

export async function getCertificates(): Promise<Certificate[]> {
  return list<Certificate>("certificates");
}

export async function getServices(): Promise<Service[]> {
  return list<Service>("services");
}

export async function getTestimonials(): Promise<Testimonial[]> {
  return list<Testimonial>("testimonials");
}

export async function getBlogPosts(): Promise<BlogPost[]> {
  const supabase = createStaticClient();
  if (!supabase) return fallbackContent.blog_posts;
  const data = await safeQuery<BlogPost[]>(async () =>
    supabase
      .from("blog_posts")
      .select("*")
      .eq("is_published", true)
      .is("deleted_at", null)
      .order("published_at", { ascending: false, nullsFirst: false })
  );
  return data ?? fallbackContent.blog_posts;
}

export async function getBlogPostBySlug(slug: string): Promise<BlogPost | null> {
  const supabase = createStaticClient();
  if (!supabase) return fallbackContent.blog_posts.find((p) => p.slug === slug) ?? null;
  const data = await safeQuery<BlogPost>(async () =>
    supabase
      .from("blog_posts")
      .select("*")
      .eq("slug", slug)
      .eq("is_published", true)
      .is("deleted_at", null)
      .single()
  );
  if (data) return data;
  return fallbackContent.blog_posts.find((p) => p.slug === slug) ?? null;
}

export async function getGallery(): Promise<GalleryItem[]> {
  return list<GalleryItem>("gallery");
}

export async function getGuestbook(): Promise<GuestbookEntry[]> {
  const supabase = createStaticClient();
  if (!supabase) return [];
  const data = await safeQuery<GuestbookEntry[]>(async () =>
    supabase
      .from("guestbook")
      .select("*")
      .eq("is_published", true)
      .is("deleted_at", null)
      .order("created_at", { ascending: false })
      .limit(50)
  );
  return data ?? [];
}

export async function getSocialLinks(): Promise<SocialLink[]> {
  return list<SocialLink>("social_links");
}

export interface HomeContent {
  profile: Profile;
  settings: SiteSettings;
  projects: Project[];
  skills: (Skill & { category: SkillCategory | null })[];
  experiences: Experience[];
  education: Education[];
  certificates: Certificate[];
  services: Service[];
  testimonials: Testimonial[];
  posts: BlogPost[];
  gallery: GalleryItem[];
  guestbook: GuestbookEntry[];
  socials: SocialLink[];
}

/** Semua konten home dalam satu parallel fetch (ISR per halaman). */
export async function getHomeContent(): Promise<HomeContent> {
  const [
    profile, settings, projects, skills, experiences, education,
    certificates, services, testimonials, posts, gallery, guestbook, socials,
  ] = await Promise.all([
    getProfile(), getSiteSettings(), getProjects(), getSkills(),
    getExperiences(), getEducation(), getCertificates(), getServices(),
    getTestimonials(), getBlogPosts(), getGallery(), getGuestbook(), getSocialLinks(),
  ]);
  return {
    profile, settings, projects, skills, experiences, education,
    certificates, services, testimonials, posts, gallery, guestbook, socials,
  };
}
