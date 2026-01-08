"use client";

import StatCard from "@/components/Dashboard/widgets/StatCard";
import QuickLinks from "@/components/Dashboard/widgets/QuickLinks";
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

export default function DashboardKepalaBadan({ summary }) {
  const w = summary?.widgets || {};

  const notDisposedCount = w.not_disposed_count ?? 0;
  const inDispositionCount = w.in_disposition_count ?? 0;
  const overdueCount = w.overdue_count ?? 0;

  const notDisposedLatest = w.not_disposed_latest || [];
  const overdueLatest = w.overdue_latest || [];

  return (
    <div>
      <h4 className="mb-3">Dashboard Kepala Badan</h4>

      <div className="row g-3 mb-3">
        <div className="col-12 col-md-4">
          <StatCard
            title="Surat Masuk"
            badge="Belum Didisposisi"
            value={notDisposedCount}
            iconClass="ri-mail-send-line"
            accent="warning"
            variant="gradient"
          />
        </div>

        <div className="col-12 col-md-4">
          <StatCard
            title="Surat Masuk"
            badge="Dalam Disposisi"
            value={inDispositionCount}
            iconClass="ri-time-line"
            accent="info"
            variant="gradient"
          />
        </div>

        <div className="col-12 col-md-4">
          <StatCard
            title="Disposisi"
            badge="Overdue"
            value={overdueCount}
            iconClass="ri-alarm-warning-line"
            accent="danger"
            variant="gradient"
          />
        </div>
      </div>

      <div className="row g-3">
        <div className="col-12 col-lg-4">
          <QuickLinks
            title="Quick Links"
            links={(w.quick_actions || []).map((a) => ({ label: a.label, href: a.href }))}
          />
        </div>

        <div className="col-12 col-lg-8">
          <div className="row g-3">
            <div className="col-12">
              <Card className="bg-white border-0 rounded-3">
                <Card.Body>
                  <div className="fw-semibold mb-2">5 Surat Terbaru (Belum Didisposisi)</div>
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
                        {notDisposedLatest.map((r) => (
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
                                href={`/dashboard/surat-masuk/${r.id}/monitoring`}
                                className="btn btn-sm btn-outline-secondary"
                              >
                                Monitoring
                              </Link>
                            </td>
                          </tr>
                        ))}
                        {notDisposedLatest.length === 0 && (
                          <tr>
                            <td colSpan={3} className="text-center text-muted py-3">
                              Tidak ada data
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
                  <div className="fw-semibold mb-2">Overdue (Ringkas)</div>
                  <div className="table-responsive">
                    <Table className="align-middle mb-0">
                      <thead>
                        <tr>
                          <th style={{ width: 120 }}>Due</th>
                          <th>Perihal</th>
                        </tr>
                      </thead>
                      <tbody>
                        {overdueLatest.map((r) => (
                          <tr key={r.id}>
                            <td className="text-muted small">{dmy(r.due_date)}</td>
                            <td>
                              <div className="fw-semibold">{r.perihal || "-"}</div>
                              <div className="text-muted small">{r.kepada_unit_name || "-"}</div>
                            </td>
                          </tr>
                        ))}
                        {overdueLatest.length === 0 && (
                          <tr>
                            <td colSpan={2} className="text-center text-muted py-3">
                              Tidak ada overdue (atau due_date belum digunakan)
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