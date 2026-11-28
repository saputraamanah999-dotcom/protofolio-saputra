import { redirect } from "next/navigation";
import { getAdmin } from "@/lib/admin/auth";
import { LoginForm } from "./login-form";

export const metadata = { title: "Masuk — Admin" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; next?: string; sent?: string }>;
}) {
  const admin = await getAdmin();
  if (admin) redirect("/admin");
  const sp = await searchParams;
  return <LoginForm error={sp.error} nextPath={sp.next} sent={sp.sent} />;
}
