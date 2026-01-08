"use client";

import SuratKeluarTemplateForm from "@/components/SuratKeluar/SuratKeluarTemplateForm";
import SuratKeluarVerifyHashCard from "@/components/SuratKeluar/SuratKeluarVerifyHashCard";

export default function Page() {
  return (
    <>
      <h2 className="mb-4">Template Surat, QR, & Verifikasi Hash</h2>
      <div className="mb-5">
        <SuratKeluarTemplateForm />
      </div>
      <SuratKeluarVerifyHashCard />
    </>
  );
}