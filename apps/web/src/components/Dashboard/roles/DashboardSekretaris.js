"use client";

import StatCard from "@/components/Dashboard/widgets/StatCard";
import QuickLinks from "@/components/Dashboard/widgets/QuickLinks";
import LatestList from "@/components/Dashboard/widgets/LatestList";

export default function DashboardSekretaris({ summary }) {
  const queue = summary?.queue || {};
  const overdue = summary?.overdue || {};
  const agenda = summary?.agenda || {};

  return (
    <div>
      <h4 className="mb-3">Dashboard Sekretaris</h4>

      <div className="row g-3 mb-3">
        <div className="col-12 col-md-4">
          <StatCard
            title="Rekap Inbox"
            badge="Surat Masuk (Total)"
            value={agenda.total}
            iconClass="ri-mail-unread-line"
            accent="primary"
            variant="gradient"
          />
        </div>

        <div className="col-12 col-md-4">
          <StatCard
            title="Koordinasi"
            badge="Perlu Arahan Pimpinan"
            value={queue.not_disposed}
            iconClass="ri-user-follow-line"
            accent="warning"
            variant="gradient"
          />
        </div>

        <div className="col-12 col-md-4">
          <StatCard
            title="Kontrol"
            badge="Terlambat Ditindak"
            value={overdue.overdue_open}
            iconClass="ri-timer-flash-line"
            accent="danger"
            variant="gradient"
          />
        </div>
      </div>

      <div className="row g-3">
        <div className="col-12 col-lg-4">
          <QuickLinks
            title="Akses Cepat"
            links={[
              { label: "Disposisi Surat Masuk", href: "/dashboard/surat-masuk/disposisi" },
              { label: "Agenda Surat Masuk", href: "/dashboard/surat-masuk" },
            ]}
          />
        </div>
        <div className="col-12 col-lg-8">
          <LatestList title="Surat Terbaru (untuk monitoring)" rows={summary?.latestSuratMasuk || []} />
        </div>
      </div>
    </div>
  );
}