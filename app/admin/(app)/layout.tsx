import { redirect } from "next/navigation";
import { getAdmin } from "@/lib/admin/auth";
import { getInboxBadges } from "@/lib/admin/queries";
import { AdminShell } from "@/components/admin/AdminShell";

export default async function AdminAppLayout({ children }: { children: React.ReactNode }) {
  const admin = await getAdmin();
  if (!admin) redirect("/admin/login");
  const badges = await getInboxBadges();

  return (
    <AdminShell admin={admin} badges={badges}>
      {children}
    </AdminShell>
  );
}
