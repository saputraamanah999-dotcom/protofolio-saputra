"use client";

import { useState } from "react";
import { GlassSurface, GlassSwitch, toast } from "@/components/glass";
import { setAvailability } from "@/lib/admin/actions";

/** Toggle status "tersedia" — langsung tampil realtime di hero website. */
export function AvailabilityToggle({ initial }: { initial: boolean }) {
  const [on, setOn] = useState(initial);
  const [busy, setBusy] = useState(false);

  return (
    <GlassSurface variant="subtle" className="p-4 !rounded-[22px]">
      <GlassSwitch
        checked={on}
        onChange={async (b) => {
          setOn(b); // optimistic
          setBusy(true);
          try {
            await setAvailability(b);
            toast.success(b ? "Status: tersedia!" : "Status: penuh");
          } catch {
            setOn(!b); // rollback
            toast.error("Gagal mengubah status");
          } finally {
            setBusy(false);
          }
        }}
        label={busy ? "Menyimpan…" : on ? "Tersedia untuk proyek" : "Sedang penuh"}
        description="Tampil realtime di hero website"
      />
    </GlassSurface>
  );
}
