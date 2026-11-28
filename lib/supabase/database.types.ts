/**
 * Tipe database Supabase — ditulis manual mengikuti supabase/migrations/*.sql.
 * Regenerasi otomatis bila Supabase CLI tersedia:
 *   npm run db:types
 */
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export interface Database {
  public: {
    Tables: {
      admin_users: {
        Row: {
          id: string; user_id: string; email: string; role: "owner" | "editor";
          last_login_at: string | null; last_login_ip: string | null;
          created_at: string; updated_at: string;
        };
        Insert: {
          id?: string; user_id: string; email: string; role?: "owner" | "editor";
          last_login_at?: string | null; last_login_ip?: string | null;
          created_at?: string; updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["admin_users"]["Insert"]>;
      };
      profiles: {
        Row: {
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
        };
        Insert: Partial<Omit<Database["public"]["Tables"]["profiles"]["Row"], "id" | "created_at" | "updated_at">> & { id?: string };
        Update: Partial<Database["public"]["Tables"]["profiles"]["Insert"]>;
      };
      site_settings: {
        Row: {
          id: string; site_title_id: string; site_title_en: string;
          site_description_id: string; site_description_en: string;
          default_locale: string; og_image_url: string | null; favicon_url: string | null;
          feature_intro: boolean; feature_cursor: boolean; feature_guestbook: boolean;
          feature_blog: boolean; feature_gallery: boolean;
          maintenance_mode: boolean; maintenance_message_id: string; maintenance_message_en: string;
          whatsapp_number: string | null; analytics_enabled: boolean;
          created_at: string; updated_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["site_settings"]["Row"]> & { id?: string };
        Update: Partial<Database["public"]["Tables"]["site_settings"]["Insert"]>;
      };
      theme_settings: {
        Row: {
          id: string; accent_1: string; accent_2: string; accent_3: string; accent_4: string;
          glass_blur: number; glass_opacity: number; glass_saturate: number;
          default_mode: "light" | "dark" | "system";
          reduce_transparency: boolean; custom_css: string | null;
          created_at: string; updated_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["theme_settings"]["Row"]> & { id?: string };
        Update: Partial<Database["public"]["Tables"]["theme_settings"]["Insert"]>;
      };
      skill_categories: {
        Row: {
          id: string; name_id: string; name_en: string; icon: string | null;
          created_at: string; updated_at: string;
          is_published: boolean; sort_order: number; deleted_at: string | null;
        };
        Insert: { id?: string; name_id: string; name_en: string; icon?: string | null; created_at?: string; updated_at?: string; is_published?: boolean; sort_order?: number; deleted_at?: string | null };
        Update: Partial<Database["public"]["Tables"]["skill_categories"]["Insert"]>;
      };
      skills: {
        Row: {
          id: string; category_id: string | null; name: string; level: number;
          icon: string | null; color: string | null; years_experience: number | null;
          created_at: string; updated_at: string;
          is_published: boolean; sort_order: number; deleted_at: string | null;
        };
        Insert: { id?: string; category_id?: string | null; name: string; level?: number; icon?: string | null; color?: string | null; years_experience?: number | null; created_at?: string; updated_at?: string; is_published?: boolean; sort_order?: number; deleted_at?: string | null };
        Update: Partial<Database["public"]["Tables"]["skills"]["Insert"]>;
      };
      projects: {
        Row: {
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
        };
        Insert: { id?: string; slug: string; title_id: string; title_en: string } & Partial<Omit<Database["public"]["Tables"]["projects"]["Row"], "id" | "slug" | "title_id" | "title_en">>;
        Update: Partial<Database["public"]["Tables"]["projects"]["Insert"]>;
      };
      project_images: {
        Row: {
          id: string; project_id: string; image_url: string;
          alt_id: string; alt_en: string; caption_id: string; caption_en: string;
          blurhash: string | null; width: number | null; height: number | null;
          created_at: string; updated_at: string;
          is_published: boolean; sort_order: number; deleted_at: string | null;
        };
        Insert: { id?: string; project_id: string; image_url: string } & Partial<Omit<Database["public"]["Tables"]["project_images"]["Row"], "id" | "project_id" | "image_url">>;
        Update: Partial<Database["public"]["Tables"]["project_images"]["Insert"]>;
      };
      experiences: {
        Row: {
          id: string; company: string; role_id: string; role_en: string;
          description_id: string; description_en: string;
          location_id: string; location_en: string;
          start_date: string | null; end_date: string | null; is_current: boolean;
          company_url: string | null; logo_url: string | null;
          created_at: string; updated_at: string;
          is_published: boolean; sort_order: number; deleted_at: string | null;
        };
        Insert: { id?: string; company: string; role_id: string; role_en: string } & Partial<Omit<Database["public"]["Tables"]["experiences"]["Row"], "id" | "company" | "role_id" | "role_en">>;
        Update: Partial<Database["public"]["Tables"]["experiences"]["Insert"]>;
      };
      education: {
        Row: {
          id: string; school: string;
          degree_id: string; degree_en: string; field_id: string; field_en: string;
          start_year: number | null; end_year: number | null;
          description_id: string; description_en: string;
          created_at: string; updated_at: string;
          is_published: boolean; sort_order: number; deleted_at: string | null;
        };
        Insert: { id?: string; school: string } & Partial<Omit<Database["public"]["Tables"]["education"]["Row"], "id" | "school">>;
        Update: Partial<Database["public"]["Tables"]["education"]["Insert"]>;
      };
      certificates: {
        Row: {
          id: string; title_id: string; title_en: string; issuer: string;
          issue_date: string | null; expiry_date: string | null;
          credential_id: string | null; credential_url: string | null; image_url: string | null;
          created_at: string; updated_at: string;
          is_published: boolean; sort_order: number; deleted_at: string | null;
        };
        Insert: { id?: string; title_id: string; title_en: string; issuer: string } & Partial<Omit<Database["public"]["Tables"]["certificates"]["Row"], "id" | "title_id" | "title_en" | "issuer">>;
        Update: Partial<Database["public"]["Tables"]["certificates"]["Insert"]>;
      };
      services: {
        Row: {
          id: string; title_id: string; title_en: string;
          description_id: string; description_en: string;
          icon: string | null; price_from: number | null; price_currency: string;
          features_id: string[]; features_en: string[];
          created_at: string; updated_at: string;
          is_published: boolean; sort_order: number; deleted_at: string | null;
        };
        Insert: { id?: string; title_id: string; title_en: string } & Partial<Omit<Database["public"]["Tables"]["services"]["Row"], "id" | "title_id" | "title_en">>;
        Update: Partial<Database["public"]["Tables"]["services"]["Insert"]>;
      };
      testimonials: {
        Row: {
          id: string; name: string; role_id: string; role_en: string; company: string | null;
          message_id: string; message_en: string;
          avatar_url: string | null; rating: number;
          created_at: string; updated_at: string;
          is_published: boolean; sort_order: number; deleted_at: string | null;
        };
        Insert: { id?: string; name: string; message_id: string; message_en: string } & Partial<Omit<Database["public"]["Tables"]["testimonials"]["Row"], "id" | "name" | "message_id" | "message_en">>;
        Update: Partial<Database["public"]["Tables"]["testimonials"]["Insert"]>;
      };
      social_links: {
        Row: {
          id: string; platform: string; label: string; url: string; icon: string | null;
          created_at: string; updated_at: string;
          is_published: boolean; sort_order: number; deleted_at: string | null;
        };
        Insert: { id?: string; platform: string; label: string; url: string } & Partial<Omit<Database["public"]["Tables"]["social_links"]["Row"], "id" | "platform" | "label" | "url">>;
        Update: Partial<Database["public"]["Tables"]["social_links"]["Insert"]>;
      };
      blog_posts: {
        Row: {
          id: string; slug: string;
          title_id: string; title_en: string;
          excerpt_id: string; excerpt_en: string;
          content_id: string; content_en: string;
          cover_url: string | null; tags: string[];
          reading_minutes: number; views: number; published_at: string | null;
          created_at: string; updated_at: string;
          is_published: boolean; sort_order: number; deleted_at: string | null;
        };
        Insert: { id?: string; slug: string; title_id: string; title_en: string } & Partial<Omit<Database["public"]["Tables"]["blog_posts"]["Row"], "id" | "slug" | "title_id" | "title_en">>;
        Update: Partial<Database["public"]["Tables"]["blog_posts"]["Insert"]>;
      };
      gallery: {
        Row: {
          id: string; title_id: string; title_en: string; image_url: string;
          thumbnail_url: string | null; alt_id: string; alt_en: string;
          blurhash: string | null; width: number | null; height: number | null;
          folder: string; tags: string[]; taken_at: string | null;
          created_at: string; updated_at: string;
          is_published: boolean; sort_order: number; deleted_at: string | null;
        };
        Insert: { id?: string; image_url: string } & Partial<Omit<Database["public"]["Tables"]["gallery"]["Row"], "id" | "image_url">>;
        Update: Partial<Database["public"]["Tables"]["gallery"]["Insert"]>;
      };
      media_library: {
        Row: {
          id: string; file_name: string; file_url: string; thumbnail_url: string | null;
          mime_type: string; size_bytes: number;
          width: number | null; height: number | null; blurhash: string | null;
          alt_text: string; folder: string; tags: string[];
          uploaded_by: string | null;
          created_at: string; updated_at: string;
          is_published: boolean; sort_order: number; deleted_at: string | null;
        };
        Insert: { id?: string; file_name: string; file_url: string; mime_type: string } & Partial<Omit<Database["public"]["Tables"]["media_library"]["Row"], "id" | "file_name" | "file_url" | "mime_type">>;
        Update: Partial<Database["public"]["Tables"]["media_library"]["Insert"]>;
      };
      messages: {
        Row: {
          id: string; name: string; email: string; subject: string; message: string;
          attachment_url: string | null;
          is_read: boolean; is_starred: boolean; is_archived: boolean;
          replied_at: string | null; ip_hash: string | null; user_agent: string | null;
          created_at: string; updated_at: string;
          is_published: boolean; sort_order: number; deleted_at: string | null;
        };
        Insert: { id?: string; name: string; email: string; message: string } & Partial<Omit<Database["public"]["Tables"]["messages"]["Row"], "id" | "name" | "email" | "message">>;
        Update: Partial<Database["public"]["Tables"]["messages"]["Insert"]>;
      };
      guestbook: {
        Row: {
          id: string; name: string; message: string; website: string | null;
          avatar_color: string; ip_hash: string | null;
          created_at: string; updated_at: string;
          is_published: boolean; sort_order: number; deleted_at: string | null;
        };
        Insert: { id?: string; name: string; message: string } & Partial<Omit<Database["public"]["Tables"]["guestbook"]["Row"], "id" | "name" | "message">>;
        Update: Partial<Database["public"]["Tables"]["guestbook"]["Insert"]>;
      };
      page_views: {
        Row: {
          id: string; path: string; referrer: string | null; session_id: string | null;
          device: string | null; browser: string | null; os: string | null;
          country: string | null; city: string | null; locale: string | null;
          created_at: string; updated_at: string;
          is_published: boolean; sort_order: number; deleted_at: string | null;
        };
        Insert: { id?: string; path: string } & Partial<Omit<Database["public"]["Tables"]["page_views"]["Row"], "id" | "path">>;
        Update: Partial<Database["public"]["Tables"]["page_views"]["Insert"]>;
      };
      visitor_sessions: {
        Row: {
          id: string; session_id: string; first_path: string | null; last_path: string | null;
          page_count: number; device: string | null; country: string | null; city: string | null;
          last_seen_at: string;
          created_at: string; updated_at: string;
          is_published: boolean; sort_order: number; deleted_at: string | null;
        };
        Insert: { id?: string; session_id: string } & Partial<Omit<Database["public"]["Tables"]["visitor_sessions"]["Row"], "id" | "session_id">>;
        Update: Partial<Database["public"]["Tables"]["visitor_sessions"]["Insert"]>;
      };
      click_events: {
        Row: {
          id: string; event_name: string; target_id: string | null; target_type: string | null;
          path: string | null; session_id: string | null; metadata: Json;
          created_at: string; updated_at: string;
          is_published: boolean; sort_order: number; deleted_at: string | null;
        };
        Insert: { id?: string; event_name: string } & Partial<Omit<Database["public"]["Tables"]["click_events"]["Row"], "id" | "event_name">>;
        Update: Partial<Database["public"]["Tables"]["click_events"]["Insert"]>;
      };
      notifications: {
        Row: {
          id: string; type: string; title: string; body: string;
          link: string | null; data: Json; is_read: boolean;
          created_at: string; updated_at: string;
          is_published: boolean; sort_order: number; deleted_at: string | null;
        };
        Insert: { id?: string; type: string; title: string } & Partial<Omit<Database["public"]["Tables"]["notifications"]["Row"], "id" | "type" | "title">>;
        Update: Partial<Database["public"]["Tables"]["notifications"]["Insert"]>;
      };
      push_subscriptions: {
        Row: {
          id: string; endpoint: string; p256dh: string; auth_key: string;
          user_agent: string | null; label: string | null;
          created_at: string; updated_at: string;
          is_published: boolean; sort_order: number; deleted_at: string | null;
        };
        Insert: { id?: string; endpoint: string; p256dh: string; auth_key: string } & Partial<Omit<Database["public"]["Tables"]["push_subscriptions"]["Row"], "id" | "endpoint" | "p256dh" | "auth_key">>;
        Update: Partial<Database["public"]["Tables"]["push_subscriptions"]["Insert"]>;
      };
      audit_logs: {
        Row: {
          id: string; actor_id: string | null; actor_email: string | null;
          action: string; table_name: string; record_id: string | null;
          changes: Json | null; ip: string | null;
          created_at: string; updated_at: string;
          is_published: boolean; sort_order: number; deleted_at: string | null;
        };
        Insert: { id?: string; action: string; table_name: string } & Partial<Omit<Database["public"]["Tables"]["audit_logs"]["Row"], "id" | "action" | "table_name">>;
        Update: Partial<Database["public"]["Tables"]["audit_logs"]["Insert"]>;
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
