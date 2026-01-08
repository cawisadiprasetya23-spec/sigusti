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

export default function DashboardKabid({ summary }) {
  const unitId = summary?.unitId ?? "-";
  const w = summary?.widgets || {};

  const items = w.latest_in_unit || [];
  const openCount = w.open_in_unit ?? 0;
  const overdueCount = w.overdue_in_unit ?? 0;
  const returnedCount = w.returned_need_fix ?? 0;

  return (
    <div>
      <h4 className="mb-3">Dashboard Kepala Bidang</h4>
      <div className="text-muted small mb-2">
        Unit ID: {unitId} • Data: {items.length}
      </div>

      <div className="row g-3 mb-3">
        <div className="col-12 col-md-4">
          <StatCard
            title="Pekerjaan Unit"
            badge="Disposisi Masuk (Open)"
            value={openCount}
            iconClass="ri-task-line"
            accent="info"
            variant="gradient"
          />
        </div>
        <div className="col-12 col-md-4">
          <StatCard
            title="Prioritas"
            badge="Melewati Deadline"
            value={overdueCount}
            iconClass="ri-alarm-warning-line"
            accent="danger"
            variant="gradient"
          />
        </div>
        <div className="col-12 col-md-4">
          <StatCard
            title="Perbaikan"
            badge="Returned"
            value={returnedCount}
            iconClass="ri-arrow-go-back-line"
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
          <Card className="bg-white border-0 rounded-3">
            <Card.Body>
              <div className="fw-semibold mb-2">Daftar Disposisi Terbaru untuk Unit Saya</div>
              <div className="table-responsive">
                <Table className="align-middle mb-0">
                  <thead>
                    <tr>
                      <th style={{ width: 120 }}>Due</th>
                      <th>Perihal</th>
                      <th style={{ width: 140 }}>Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.map((r) => (
                      <tr key={r.id}>
                        <td className="text-muted small">{dmy(r.due_date)}</td>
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
                    {items.length === 0 && (
                      <tr>
                        <td colSpan={3} className="text-center text-muted py-3">
                          Tidak ada disposisi untuk unit Anda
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
  );
}