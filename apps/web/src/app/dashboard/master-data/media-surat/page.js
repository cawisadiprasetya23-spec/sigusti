"use client";

import JenisSuratTable from "@/components/MasterData/MediaSuratTable";

export default function Page() {
  return (
    <>
      <h2 className="mb-1">Master Media Surat</h2>
      <p className="text-muted mb-4">
        Pengelolaan media surat untuk modul surat masuk dan surat keluar.
      </p>

      <JenisSuratTable />
    </>
  );
}
