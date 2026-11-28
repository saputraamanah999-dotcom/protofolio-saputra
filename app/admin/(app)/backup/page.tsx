import { BackupClient } from "./backup-client";

export const metadata = { title: "Backup — Admin" };
export const dynamic = "force-dynamic";

export default function BackupPage() {
  return <BackupClient />;
}
