"use client";

import QuickLinks from "@/components/Dashboard/widgets/QuickLinks";
import StatCard from "@/components/Dashboard/widgets/StatCard";
import { Card, Table } from "react-bootstrap";
import Link from "next/link";

function dmy(input) {
  if (!input) return "-";
  const d = new Date(input);
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const yyyy = d.getFullYear();
  return `${dd}-${mm}-${yyyy}`;
}

export default function DashboardSekretariat({ summary }) {
  const w = summary?.widgets || {};

  const withoutFile = w.without_file_list || [];
  const unitLatest = w.disposisi_unit_latest || [];
  const personalLatest = w.disposisi_personal_latest || [];

  return (
    <div>
      <h4 className="mb-3">Dashboard Sekretariat</h4>

      <div className="row g-3 mb-3">
        <div className="col-12 col-md-4">
          <StatCard
            title="Surat Masuk"
            badge="Hari Ini"
            value={w.surat_masuk_today ?? 0}
            iconClass="ri-inbox-2-line"
            accent="primary"
            variant="gradient"
          />
        </div>

        <div className="col-12 col-md-4">
          <StatCard
            title="Surat Masuk"
            badge="7 Hari Terakhir"
            value={w.surat_masuk_week ?? 0}
            iconClass="ri-calendar-line"
            accent="info"
            variant="gradient"
          />
        </div>

        <div className="col-12 col-md-4">
          <StatCard
            title="Lampiran"
            badge="Belum Ada Lampiran"
            value={withoutFile.length}
            iconClass="ri-attachment-2"
            accent="warning"
            variant="gradient"
          />
        </div>
      </div>

      <div className="row g-3">
        <div className="col-12 col-lg-4">
          <QuickLinks
            title="Akses Cepat"
            links={(w.quick_actions || []).map((a) => ({ label: a.label, href: a.href }))}
          />
        </div>

        <div className="col-12 col-lg-8">
          <div className="row g-3">
            <div className="col-12">
              <Card className="bg-white border-0 rounded-3">
                <Card.Body>
                  <div className="d-flex justify-content-between align-items-center mb-2">
                    <div className="fw-semibold">Disposisi Masuk (Unit Sekretariat)</div>
                    <div className="text-muted small">Open: {w.disposisi_unit_open ?? 0}</div>
                  </div>

                  <div className="table-responsive">
                    <Table className="align-middle mb-0">
                      <thead>
                        <tr>
                          <th style={{ width: 120 }}>Terima</th>
                          <th>Perihal</th>
                          <th style={{ width: 140 }}>Aksi</th>
                        </tr>
                      </thead>
                      <tbody>
                        {unitLatest.map((r) => (
                          <tr key={r.id}>
                            <td className="text-muted small">{dmy(r.tanggal_terima)}</td>
                            <td>
                              <div className="fw-semibold">{r.perihal || "-"}</div>
                              <div className="text-muted small">
                                {r.nomor_surat || "-"} • {r.asal_surat || "-"}
                              </div>
                            </td>
                            <td>
                              <Link
                                href={`/dashboard/surat-masuk/${r.surat_masuk_id}/monitoring`}
                                className="btn btn-sm btn-outline-secondary"
                              >
                                Monitoring
                              </Link>
                            </td>
                          </tr>
                        ))}
                        {unitLatest.length === 0 && (
                          <tr>
                            <td colSpan={3} className="text-center text-muted py-3">
                              Tidak ada disposisi unit
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </Table>
                  </div>
                </Card.Body>
              </Card>
            </div>

            <div className="col-12">
              <Card className="bg-white border-0 rounded-3">
                <Card.Body>
                  <div className="d-flex justify-content-between align-items-center mb-2">
                    <div className="fw-semibold">Disposisi Masuk (Personal)</div>
                    <div className="text-muted small">Open: {w.disposisi_personal_open ?? 0}</div>
                  </div>

                  <div className="table-responsive">
                    <Table className="align-middle mb-0">
                      <thead>
                        <tr>
                          <th style={{ width: 120 }}>Terima</th>
                          <th>Perihal</th>
                          <th style={{ width: 140 }}>Aksi</th>
                        </tr>
                      </thead>
                      <tbody>
                        {personalLatest.map((r) => (
                          <tr key={r.id}>
                            <td className="text-muted small">{dmy(r.tanggal_terima)}</td>
                            <td>
                              <div className="fw-semibold">{r.perihal || "-"}</div>
                              <div className="text-muted small">
                                {r.nomor_surat || "-"} • {r.asal_surat || "-"}
                              </div>
                            </td>
                            <td>
                              <Link
                                href={`/dashboard/surat-masuk/${r.surat_masuk_id}/monitoring`}
                                className="btn btn-sm btn-outline-secondary"
                              >
                                Monitoring
                              </Link>
                            </td>
                          </tr>
                        ))}
                        {personalLatest.length === 0 && (
                          <tr>
                            <td colSpan={3} className="text-center text-muted py-3">
                              Tidak ada disposisi personal
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </Table>
                  </div>
                </Card.Body>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}