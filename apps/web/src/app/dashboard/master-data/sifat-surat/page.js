"use client";

import React from "react";
import SifatSuratTable from "@/components/MasterData/SifatSuratTable";

export default function SifatSuratPage() {
  return (
    <>
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
        <div>
          <h2 className="mb-1">Master Data Sifat / Derajat Surat</h2>
          <p className="text-muted mb-0">
            Pengelolaan derajat urgensi dan kerahasiaan surat untuk seluruh modul SIPANDAI.
          </p>
        </div>
      </div>

      <SifatSuratTable />
    </>
  );
}
