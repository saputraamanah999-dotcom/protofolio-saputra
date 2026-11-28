import { createClient } from "@/lib/supabase/server";

export interface AdminSession {
  userId: string;
  email: string;
  role: "owner" | "editor";
}

/** Sesi admin dari server (RLS admin_all mewajibkan baris admin_users). */
export async function getAdmin(): Promise<AdminSession | null> {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return null;
    const { data } = await supabase
      .from("admin_users")
      .select("user_id, email, role")
      .eq("user_id", user.id)
      .single();
    if (!data) return null;
    return { userId: data.user_id, email: data.email, role: data.role as "owner" | "editor" };
  } catch {
    return null;
  }
}
