"use client";

import JenisSuratTable from "@/components/MasterData/JenisSuratTable";

export default function Page() {
  return (
    <>
      <h2 className="mb-1">Master Jenis Surat</h2>
      <p className="text-muted mb-4">
        Pengelolaan jenis surat untuk modul surat masuk dan surat keluar.
      </p>

      <JenisSuratTable />
    </>
  );
}
