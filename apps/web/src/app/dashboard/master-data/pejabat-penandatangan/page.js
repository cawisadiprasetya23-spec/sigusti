"use client";

import React from "react";
import PejabatPenandatanganTable from "@/components/MasterData/PejabatPenandatanganTable";

export default function Page() {
  return (
    <>
      <h2 className="mb-1">Pejabat Penandatangan</h2>
      <p className="text-muted mb-4">
        Master data pejabat yang berwenang menandatangani surat keluar. (Permendagri No. 83 Tahun 2022)
      </p>

      <PejabatPenandatanganTable />
    </>
  );
}
