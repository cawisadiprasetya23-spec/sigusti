"use client";

import Link from "next/link";

export default function SuratMasukBreadcrumbs({ suratMasukId, active }) {
  return (
    <nav aria-label="breadcrumb" className="mb-3">
      <ol className="breadcrumb mb-0">
        <li className="breadcrumb-item">
          <Link href="/dashboard" className="text-decoration-none">
            Dashboard
          </Link>
        </li>
        <li className="breadcrumb-item">
          <Link href="/dashboard/surat-masuk/disposisi-queue" className="text-decoration-none">
            Disposisi Surat Masuk
          </Link>
        </li>
        <li className="breadcrumb-item">
          <Link href={`/dashboard/surat-masuk/${suratMasukId}/monitoring`} className="text-decoration-none">
            Monitoring Surat
          </Link>
        </li>
        <li className="breadcrumb-item active" aria-current="page">
          {active}
        </li>
      </ol>
    </nav>
  );
}