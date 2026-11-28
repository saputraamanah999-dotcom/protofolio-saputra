import { notFound } from "next/navigation";
import { RESOURCES } from "@/lib/admin/resources";
import { getResource } from "@/lib/admin/actions";
import { ResourceForm } from "@/components/admin/ResourceForm";

export default async function ResourceEditorPage({
  params,
}: {
  params: Promise<{ resource: string; id: string }>;
}) {
  const { resource, id } = await params;
  const config = RESOURCES[resource];
  if (!config) notFound();
  const isNew = id === "new";

  let row = null;
  if (!isNew) {
    try {
      row = await getResource(config.table, id);
    } catch {}
    if (!row) notFound();
  }

  return <ResourceForm resourceKey={resource} config={config} row={row} isNew={isNew} />;
}
