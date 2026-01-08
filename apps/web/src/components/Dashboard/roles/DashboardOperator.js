"use client";

import StatCard from "@/components/Dashboard/widgets/StatCard";
import LatestList from "@/components/Dashboard/widgets/LatestList";
import QuickLinks from "@/components/Dashboard/widgets/QuickLinks";

export default function DashboardOperator({ summary }) {
  const agenda = summary?.agenda || {};
  const withoutFile = summary?.withoutFile ?? agenda.without_file ?? 0;
  const complete = (agenda.total || 0) - (withoutFile || 0);

  return (
    <div>
      <h4 className="mb-3">Dashboard Operator</h4>

      <div className="row g-3 mb-3">
        <div className="col-12 col-md-4">
          <StatCard
            title="Surat Masuk"
            badge="Total Bulan Ini"
            value={agenda.total}
            iconClass="ri-mail-unread-line"
            accent="primary"
            variant="gradient"
          />
        </div>

        <div className="col-12 col-md-4">
          <StatCard
            title="Lampiran"
            badge="Belum Lengkap"
            value={withoutFile}
            iconClass="ri-file-warning-line"
            accent="warning"
            variant="gradient"
          />
        </div>

        <div className="col-12 col-md-4">
          <StatCard
            title="Lampiran"
            badge="Lengkap"
            value={complete}
            iconClass="ri-checkbox-circle-line"
            accent="success"
            variant="gradient"
          />
        </div>
      </div>

      <div className="row g-3">
        <div className="col-12 col-lg-4">
          <QuickLinks title="Quick Links" links={[{ label: "Agenda Surat Masuk", href: "/dashboard/surat-masuk" }]} />
        </div>
        <div className="col-12 col-lg-8">
          <LatestList title="Surat Masuk Terbaru" rows={summary?.latestSuratMasuk || []} />
        </div>
      </div>
    </div>
  );
}