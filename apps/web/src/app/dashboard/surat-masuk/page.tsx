// apps/web/src/app/dashboard/surat-masuk/page.tsx
"use client";

import React from "react";
import SuratMasukQueueTable from "@/components/SuratMasuk/SuratMasukQueueTable";
import SuratMasukStats from "@/components/SuratMasuk/SuratMasukStats";
import { useSuratMasuk } from "@/hooks/useSuratMasuk";

export default function PageSuratMasuk() {
  const vm = useSuratMasuk();

  return (
    <div className="p-3">
      <SuratMasukStats
        stats={vm.stats}
        startDate={vm.startDate}
        endDate={vm.endDate}
        setStartDate={vm.setStartDate}
        setEndDate={vm.setEndDate}
      />


      <SuratMasukQueueTable
        items={vm.items}
        loading={vm.loading}
        notice={vm.notice}
        clearNotice={vm.clearNotice}
        state={vm.state}
        setState={vm.setState}
        search={vm.search}
        setSearch={vm.setSearch}
        handleAddNew={vm.handleAddNew}
        handleEdit={vm.handleEdit}
        handleDelete={vm.handleDelete}
        handleSubmit={vm.handleSubmit}
        showModal={vm.showModal}
        setShowModal={vm.setShowModal}
        editData={vm.editData}
        setEditData={vm.setEditData}
        page={vm.page}
        setPage={vm.setPage}
        lastPage={vm.lastPage}
        total={vm.total}
        limit={vm.limit}
        onExportXlsx={vm.handleExportXlsx}
        onExportCsv={vm.handleExportCsv}
        exportingXlsx={vm.exportingXlsx}
        exportingCsv={vm.exportingCsv}
      />
    </div>
  );
}
