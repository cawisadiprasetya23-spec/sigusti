"use client";

import JenisSuratTable from "@/components/MasterData/StatusSuratTable";

export default function Page() {
  return (
    <>
      <h2 className="mb-1">Master Status Surat</h2>
      <p className="text-muted mb-4">
        Pengelolaan status surat untuk modul surat masuk dan surat keluar.
      </p>

      <JenisSuratTable />
    </>
  );
}
