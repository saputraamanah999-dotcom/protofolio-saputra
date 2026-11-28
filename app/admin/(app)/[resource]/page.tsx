import { notFound } from "next/navigation";
import { RESOURCES, RESOURCE_KEYS } from "@/lib/admin/resources";
import { listResource } from "@/lib/admin/actions";
import { ResourceList } from "@/components/admin/ResourceList";

export function generateStaticParams() {
  return RESOURCE_KEYS.map((resource) => ({ resource }));
}

export default async function ResourcePage({
  params,
  searchParams,
}: {
  params: Promise<{ resource: string }>;
  searchParams: Promise<{ q?: string; trash?: string }>;
}) {
  const { resource } = await params;
  const config = RESOURCES[resource];
  if (!config) notFound();
  const sp = await searchParams;
  const trash = sp.trash === "1";

  let rows: Awaited<ReturnType<typeof listResource>> = [];
  let trashCount = 0;
  try {
    rows = await listResource(config.table, { search: sp.q, trash });
    if (!trash) {
      const t = await listResource(config.table, { trash: true, limit: 1 });
      trashCount = t.length > 0 ? (await listResource(config.table, { trash: true })).length : 0;
    }
  } catch {}

  return (
    <ResourceList
      resourceKey={resource}
      config={config}
      rows={rows}
      search={sp.q ?? ""}
      trash={trash}
      trashCount={trashCount}
    />
  );
}
