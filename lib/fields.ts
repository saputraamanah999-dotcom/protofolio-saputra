import type { Tables } from "@/lib/supabase/database.types";

/** Modul client-safe: tipe baris + helper field bilingual. Tanpa import server. */
export type Locale = "id" | "en";
export type Profile = Tables<"profiles">;
export type Project = Tables<"projects">;
export type ProjectImage = Tables<"project_images">;
export type Skill = Tables<"skills">;
export type SkillCategory = Tables<"skill_categories">;
export type Experience = Tables<"experiences">;
export type Education = Tables<"education">;
export type Certificate = Tables<"certificates">;
export type Service = Tables<"services">;
export type Testimonial = Tables<"testimonials">;
export type BlogPost = Tables<"blog_posts">;
export type GalleryItem = Tables<"gallery">;
export type GuestbookEntry = Tables<"guestbook">;
export type SocialLink = Tables<"social_links">;
export type SiteSettings = Tables<"site_settings">;
export type ThemeSettings = Tables<"theme_settings">;
export type Message = Tables<"messages">;
export type Notification = Tables<"notifications">;
export type NotificationPrefs = Tables<"notification_prefs">;
export type MediaItem = Tables<"media_library">;
type AuditLog = Tables<"audit_logs">;
export type { AuditLog };

/** Ambil field bilingual: obj.title_id / obj.title_en. */
export function pick(obj: object, base: string, locale: Locale): string {
  const r = obj as Record<string, unknown>;
  const v = r[`${base}_${locale}`];
  if (typeof v === "string" && v) return v;
  const other = r[`${base}_${locale === "id" ? "en" : "id"}`];
  return typeof other === "string" ? other : "";
}

export function pickList(obj: object, base: string, locale: Locale): string[] {
  const v = (obj as Record<string, unknown>)[`${base}_${locale}`];
  if (Array.isArray(v)) return v as string[];
  return [];
}
