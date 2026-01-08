"use client";

import AuditLogTable from "@/components/MasterData/AuditLogTable";

export default function AuditLogPage() {
  return (
    <div className="page-wrapper">
      <div className="page-header mb-4">
        <h3 className="mb-0">Audit Log</h3>
        <p className="text-muted">Semua aksi pengguna dalam sistem</p>
      </div>

      <AuditLogTable />
    </div>
  );
}
