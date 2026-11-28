/**
 * Tipe database Supabase — ditulis manual mengikuti supabase/migrations/*.sql.
 * Regenerasi otomatis bila Supabase CLI tersedia:
 *   npm run db:types
 */
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export interface AdminUsersRow {
  [key: string]: unknown;
  id: string; user_id: string; email: string; role: "owner" | "editor";
  last_login_at: string | null; last_login_ip: string | null;
  created_at: string; updated_at: string;
}

export interface ProfilesRow {
  [key: string]: unknown;
  id: string; slug: string; full_name: string;
  headline_id: string; headline_en: string;
  tagline_id: string; tagline_en: string;
  bio_id: string; bio_en: string;
  location_id: string; location_en: string;
  avatar_url: string | null; hero_image_url: string | null; resume_url: string | null;
  resume_downloads: number; available_for_work: boolean;
  email: string | null; phone: string | null; birth_year: number | null;
  created_at: string; updated_at: string;
  is_published: boolean; sort_order: number; deleted_at: string | null;
}

export interface SiteSettingsRow {
  [key: string]: unknown;
  id: string; site_title_id: string; site_title_en: string;
  site_description_id: string; site_description_en: string;
  default_locale: string; og_image_url: string | null; favicon_url: string | null;
  feature_intro: boolean; feature_cursor: boolean; feature_guestbook: boolean;
  feature_blog: boolean; feature_gallery: boolean;
  maintenance_mode: boolean; maintenance_message_id: string; maintenance_message_en: string;
  whatsapp_number: string | null; analytics_enabled: boolean;
  created_at: string; updated_at: string;
}

export interface ThemeSettingsRow {
  [key: string]: unknown;
  id: string; accent_1: string; accent_2: string; accent_3: string; accent_4: string;
  glass_blur: number; glass_opacity: number; glass_saturate: number;
  default_mode: "light" | "dark" | "system";
  reduce_transparency: boolean; custom_css: string | null;
  created_at: string; updated_at: string;
}

export interface SkillCategoriesRow {
  [key: string]: unknown;
  id: string; name_id: string; name_en: string; icon: string | null;
  created_at: string; updated_at: string;
  is_published: boolean; sort_order: number; deleted_at: string | null;
}

export interface SkillsRow {
  [key: string]: unknown;
  id: string; category_id: string | null; name: string; level: number;
  icon: string | null; color: string | null; years_experience: number | null;
  created_at: string; updated_at: string;
  is_published: boolean; sort_order: number; deleted_at: string | null;
}

export interface ProjectsRow {
  [key: string]: unknown;
  id: string; slug: string;
  title_id: string; title_en: string;
  summary_id: string; summary_en: string;
  description_id: string; description_en: string;
  problem_id: string; problem_en: string;
  process_id: string; process_en: string;
  result_id: string; result_en: string;
  cover_url: string | null; video_url: string | null;
  live_url: string | null; github_url: string | null;
  tech_stack: string[]; category: string; client_name: string | null;
  year: number | null; featured: boolean; is_private: boolean; private_token: string | null;
  views: number; clicks: number; published_at: string | null;
  created_at: string; updated_at: string;
  is_published: boolean; sort_order: number; deleted_at: string | null;
}

export interface ProjectImagesRow {
  [key: string]: unknown;
  id: string; project_id: string; image_url: string;
  alt_id: string; alt_en: string; caption_id: string; caption_en: string;
  blurhash: string | null; width: number | null; height: number | null;
  created_at: string; updated_at: string;
  is_published: boolean; sort_order: number; deleted_at: string | null;
}

export interface ExperiencesRow {
  [key: string]: unknown;
  id: string; company: string; role_id: string; role_en: string;
  description_id: string; description_en: string;
  location_id: string; location_en: string;
  start_date: string | null; end_date: string | null; is_current: boolean;
  company_url: string | null; logo_url: string | null;
  created_at: string; updated_at: string;
  is_published: boolean; sort_order: number; deleted_at: string | null;
}

export interface EducationRow {
  [key: string]: unknown;
  id: string; school: string;
  degree_id: string; degree_en: string; field_id: string; field_en: string;
  start_year: number | null; end_year: number | null;
  description_id: string; description_en: string;
  created_at: string; updated_at: string;
  is_published: boolean; sort_order: number; deleted_at: string | null;
}

export interface CertificatesRow {
  [key: string]: unknown;
  id: string; title_id: string; title_en: string; issuer: string;
  issue_date: string | null; expiry_date: string | null;
  credential_id: string | null; credential_url: string | null; image_url: string | null;
  created_at: string; updated_at: string;
  is_published: boolean; sort_order: number; deleted_at: string | null;
}

export interface ServicesRow {
  [key: string]: unknown;
  id: string; title_id: string; title_en: string;
  description_id: string; description_en: string;
  icon: string | null; price_from: number | null; price_currency: string;
  features_id: string[]; features_en: string[];
  created_at: string; updated_at: string;
  is_published: boolean; sort_order: number; deleted_at: string | null;
}

export interface TestimonialsRow {
  [key: string]: unknown;
  id: string; name: string; role_id: string; role_en: string; company: string | null;
  message_id: string; message_en: string;
  avatar_url: string | null; rating: number;
  created_at: string; updated_at: string;
  is_published: boolean; sort_order: number; deleted_at: string | null;
}

export interface SocialLinksRow {
  [key: string]: unknown;
  id: string; platform: string; label: string; url: string; icon: string | null;
  created_at: string; updated_at: string;
  is_published: boolean; sort_order: number; deleted_at: string | null;
}

export interface BlogPostsRow {
  [key: string]: unknown;
  id: string; slug: string;
  title_id: string; title_en: string;
  excerpt_id: string; excerpt_en: string;
  content_id: string; content_en: string;
  cover_url: string | null; tags: string[];
  reading_minutes: number; views: number; published_at: string | null;
  created_at: string; updated_at: string;
  is_published: boolean; sort_order: number; deleted_at: string | null;
}

export interface GalleryRow {
  [key: string]: unknown;
  id: string; title_id: string; title_en: string; image_url: string;
  thumbnail_url: string | null; alt_id: string; alt_en: string;
  blurhash: string | null; width: number | null; height: number | null;
  folder: string; tags: string[]; taken_at: string | null;
  created_at: string; updated_at: string;
  is_published: boolean; sort_order: number; deleted_at: string | null;
}

export interface MediaLibraryRow {
  [key: string]: unknown;
  id: string; file_name: string; file_url: string; thumbnail_url: string | null;
  mime_type: string; size_bytes: number;
  width: number | null; height: number | null; blurhash: string | null;
  alt_text: string; folder: string; tags: string[];
  uploaded_by: string | null;
  created_at: string; updated_at: string;
  is_published: boolean; sort_order: number; deleted_at: string | null;
}

export interface MessagesRow {
  [key: string]: unknown;
  id: string; name: string; email: string; subject: string; message: string;
  attachment_url: string | null;
  is_read: boolean; is_starred: boolean; is_archived: boolean;
  replied_at: string | null; ip_hash: string | null; user_agent: string | null;
  created_at: string; updated_at: string;
  is_published: boolean; sort_order: number; deleted_at: string | null;
}

export interface GuestbookRow {
  [key: string]: unknown;
  id: string; name: string; message: string; website: string | null;
  avatar_color: string; ip_hash: string | null;
  created_at: string; updated_at: string;
  is_published: boolean; sort_order: number; deleted_at: string | null;
}

export interface PageViewsRow {
  [key: string]: unknown;
  id: string; path: string; referrer: string | null; session_id: string | null;
  device: string | null; browser: string | null; os: string | null;
  country: string | null; city: string | null; locale: string | null;
  created_at: string; updated_at: string;
  is_published: boolean; sort_order: number; deleted_at: string | null;
}

export interface VisitorSessionsRow {
  [key: string]: unknown;
  id: string; session_id: string; first_path: string | null; last_path: string | null;
  page_count: number; device: string | null; country: string | null; city: string | null;
  last_seen_at: string;
  created_at: string; updated_at: string;
  is_published: boolean; sort_order: number; deleted_at: string | null;
}

export interface ClickEventsRow {
  [key: string]: unknown;
  id: string; event_name: string; target_id: string | null; target_type: string | null;
  path: string | null; session_id: string | null; metadata: Json;
  created_at: string; updated_at: string;
  is_published: boolean; sort_order: number; deleted_at: string | null;
}

export interface NotificationsRow {
  [key: string]: unknown;
  id: string; type: string; title: string; body: string;
  link: string | null; data: Json; is_read: boolean;
  created_at: string; updated_at: string;
  is_published: boolean; sort_order: number; deleted_at: string | null;
}

export interface PushSubscriptionsRow {
  [key: string]: unknown;
  id: string; endpoint: string; p256dh: string; auth_key: string;
  user_agent: string | null; label: string | null;
  created_at: string; updated_at: string;
  is_published: boolean; sort_order: number; deleted_at: string | null;
}

export interface AuditLogsRow {
  [key: string]: unknown;
  id: string; actor_id: string | null; actor_email: string | null;
  action: string; table_name: string; record_id: string | null;
  changes: Json | null; ip: string | null;
  created_at: string; updated_at: string;
  is_published: boolean; sort_order: number; deleted_at: string | null;
}

export interface NotificationPrefsRow {
  [key: string]: unknown;
  id: string;
  email_on_message: boolean;
  email_on_guestbook: boolean;
  push_on_message: boolean;
  push_on_guestbook: boolean;
  dnd_enabled: boolean;
  dnd_start: string;
  dnd_end: string;
  created_at: string;
  updated_at: string;
}

export interface Database {
  public: {
    Tables: {
      admin_users: {
        Row: AdminUsersRow;
        Insert: Partial<AdminUsersRow>;
        Update: Partial<AdminUsersRow>;
        Relationships: [];
      };
      profiles: {
        Row: ProfilesRow;
        Insert: Partial<ProfilesRow>;
        Update: Partial<ProfilesRow>;
        Relationships: [];
      };
      site_settings: {
        Row: SiteSettingsRow;
        Insert: Partial<SiteSettingsRow>;
        Update: Partial<SiteSettingsRow>;
        Relationships: [];
      };
      theme_settings: {
        Row: ThemeSettingsRow;
        Insert: Partial<ThemeSettingsRow>;
        Update: Partial<ThemeSettingsRow>;
        Relationships: [];
      };
      skill_categories: {
        Row: SkillCategoriesRow;
        Insert: Partial<SkillCategoriesRow>;
        Update: Partial<SkillCategoriesRow>;
        Relationships: [];
      };
      skills: {
        Row: SkillsRow;
        Insert: Partial<SkillsRow>;
        Update: Partial<SkillsRow>;
        Relationships: [];
      };
      projects: {
        Row: ProjectsRow;
        Insert: Partial<ProjectsRow>;
        Update: Partial<ProjectsRow>;
        Relationships: [];
      };
      project_images: {
        Row: ProjectImagesRow;
        Insert: Partial<ProjectImagesRow>;
        Update: Partial<ProjectImagesRow>;
        Relationships: [];
      };
      experiences: {
        Row: ExperiencesRow;
        Insert: Partial<ExperiencesRow>;
        Update: Partial<ExperiencesRow>;
        Relationships: [];
      };
      education: {
        Row: EducationRow;
        Insert: Partial<EducationRow>;
        Update: Partial<EducationRow>;
        Relationships: [];
      };
      certificates: {
        Row: CertificatesRow;
        Insert: Partial<CertificatesRow>;
        Update: Partial<CertificatesRow>;
        Relationships: [];
      };
      services: {
        Row: ServicesRow;
        Insert: Partial<ServicesRow>;
        Update: Partial<ServicesRow>;
        Relationships: [];
      };
      testimonials: {
        Row: TestimonialsRow;
        Insert: Partial<TestimonialsRow>;
        Update: Partial<TestimonialsRow>;
        Relationships: [];
      };
      social_links: {
        Row: SocialLinksRow;
        Insert: Partial<SocialLinksRow>;
        Update: Partial<SocialLinksRow>;
        Relationships: [];
      };
      blog_posts: {
        Row: BlogPostsRow;
        Insert: Partial<BlogPostsRow>;
        Update: Partial<BlogPostsRow>;
        Relationships: [];
      };
      gallery: {
        Row: GalleryRow;
        Insert: Partial<GalleryRow>;
        Update: Partial<GalleryRow>;
        Relationships: [];
      };
      media_library: {
        Row: MediaLibraryRow;
        Insert: Partial<MediaLibraryRow>;
        Update: Partial<MediaLibraryRow>;
        Relationships: [];
      };
      messages: {
        Row: MessagesRow;
        Insert: Partial<MessagesRow>;
        Update: Partial<MessagesRow>;
        Relationships: [];
      };
      guestbook: {
        Row: GuestbookRow;
        Insert: Partial<GuestbookRow>;
        Update: Partial<GuestbookRow>;
        Relationships: [];
      };
      page_views: {
        Row: PageViewsRow;
        Insert: Partial<PageViewsRow>;
        Update: Partial<PageViewsRow>;
        Relationships: [];
      };
      visitor_sessions: {
        Row: VisitorSessionsRow;
        Insert: Partial<VisitorSessionsRow>;
        Update: Partial<VisitorSessionsRow>;
        Relationships: [];
      };
      click_events: {
        Row: ClickEventsRow;
        Insert: Partial<ClickEventsRow>;
        Update: Partial<ClickEventsRow>;
        Relationships: [];
      };
      notifications: {
        Row: NotificationsRow;
        Insert: Partial<NotificationsRow>;
        Update: Partial<NotificationsRow>;
        Relationships: [];
      };
      notification_prefs: {
        Row: NotificationPrefsRow;
        Insert: Partial<NotificationPrefsRow>;
        Update: Partial<NotificationPrefsRow>;
        Relationships: [];
      };
      push_subscriptions: {
        Row: PushSubscriptionsRow;
        Insert: Partial<PushSubscriptionsRow>;
        Update: Partial<PushSubscriptionsRow>;
        Relationships: [];
      };
      audit_logs: {
        Row: AuditLogsRow;
        Insert: Partial<AuditLogsRow>;
        Update: Partial<AuditLogsRow>;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: {
      is_admin: { Args: Record<string, never>; Returns: boolean };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}

export type Tables<T extends keyof Database["public"]["Tables"]> =
  Database["public"]["Tables"][T]["Row"];
