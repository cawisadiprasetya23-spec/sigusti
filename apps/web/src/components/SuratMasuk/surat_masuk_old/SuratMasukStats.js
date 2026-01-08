"use client";

import AutoGrid from "@/components/Layout/AutoGrid";
import StatCard from "@/components/Dashboard/widgets/StatCard";

export default function SuratMasukStats({ stats }) {
  const total = stats?.total || 0;
  const byState = stats?.byState || [];

  const queue = { not_disposed: 0, in_disposition: 0, completed: 0 };
  byState.forEach((row) => {
    if (queue[row.disposisi_state] !== undefined) {
      queue[row.disposisi_state] = row.total;
    }
  });

  return (
    <div className="mx-auto" style={{ maxWidth: "1080px" }}>
        <AutoGrid gap="1rem" className="mb-3">
        <StatCard
            title="Belum Didisposisi"
            badge="Jumlah Surat"
            value={queue.not_disposed}
            iconClass="ri-mail-send-line"
            onClick={() => setState("not_disposed")}
            accent="warning"
            variant="gradient"
            titleColor="dark"
            titleSize="sm"
            mini
        />
        <StatCard
            title="Dalam Proses"
            badge="Jumlah Surat"
            value={queue.in_disposition}
            iconClass="ri-loop-left-line"
            accent="info"
            variant="gradient"
            titleColor="dark"
            titleSize="sm"
            mini
        />
        <StatCard
            title="Selesai"
            badge="Jumlah Surat"
            value={queue.completed}
            iconClass="ri-check-double-line"
            accent="success"
            variant="gradient"
            titleColor="dark"
            titleSize="sm"
            mini
        />
        <StatCard
            title="Surat Masuk Aktif"
            badge="Total"
            value={total}
            iconClass="ri-mail-open-line"
            accent="secondary"
            variant="gradient"
            titleColor="dark"
            titleSize="sm"
            mini
        />
        </AutoGrid>
    </div>
  );
}
