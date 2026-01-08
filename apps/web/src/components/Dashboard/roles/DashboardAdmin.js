"use client";

import StatCard from "@/components/Dashboard/widgets/StatCard";
import QuickLinks from "@/components/Dashboard/widgets/QuickLinks";
import { Card, Table } from "react-bootstrap";

function dmy(input) {
  if (!input) return "-";
  const d = new Date(input);
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const yyyy = d.getFullYear();
  return `${dd}-${mm}-${yyyy}`;
}

export default function DashboardAdmin({ summary }) {
  const w = summary?.widgets || {};
  const queue = w.queue || {};

  const overdue = w.overdue_disposisi ?? 0;
  const audit = w.audit_latest || [];

  return (
    <div>
      <h4 className="mb-3">Dashboard Admin</h4>

      <div className="row g-3 mb-3">
        <div className="col-12 col-md-3">
          <StatCard
            title="Disposisi Queue"
            badge="Belum Didisposisi"
            value={queue.not_disposed ?? 0}
            iconClass="ri-mail-send-line"
            accent="warning"
            variant="gradient"
          />
        </div>

        <div className="col-12 col-md-3">
          <StatCard
            title="Disposisi Queue"
            badge="Dalam Disposisi"
            value={queue.in_disposition ?? 0}
            iconClass="ri-loader-4-line"
            accent="info"
            variant="gradient"
          />
        </div>

        <div className="col-12 col-md-3">
          <StatCard
            title="Disposisi Queue"
            badge="Completed"
            value={queue.completed ?? 0}
            iconClass="ri-checkbox-circle-line"
            accent="success"
            variant="gradient"
          />
        </div>

        <div className="col-12 col-md-3">
          <StatCard
            title="Monitoring"
            badge="Overdue (Open)"
            value={overdue}
            iconClass="ri-alarm-warning-line"
            accent="danger"
            variant="gradient"
          />
        </div>
      </div>

      <div className="row g-3">
        <div className="col-12 col-lg-4">
          <QuickLinks
            title="Akses Cepat"
            links={(w.quick_links || []).map((a) => ({ label: a.label, href: a.href }))}
          />
        </div>

        <div className="col-12 col-lg-8">
          <Card className="bg-white border-0 rounded-3">
            <Card.Body>
              <div className="fw-semibold mb-2">Audit Log (Ringkas)</div>
              <div className="table-responsive">
                <Table className="align-middle mb-0">
                  <thead>
                    <tr>
                      <th style={{ width: 140 }}>Waktu</th>
                      <th>Aksi</th>
                      <th>Entitas</th>
                      <th>Actor</th>
                    </tr>
                  </thead>
                  <tbody>
                    {audit.map((r) => (
                      <tr key={r.id ?? `${r.created_at}-${r.action}`}>
                        <td className="text-muted small">{dmy(r.created_at)}</td>
                        <td className="fw-semibold">{r.action || "-"}</td>
                        <td className="text-muted small">
                          {(r.entity_type || "-") + " #" + (r.entity_id ?? "-")}
                        </td>
                        <td className="text-muted small">
                          {r.actor_name || "-"} {r.actor_unit_name ? `• ${r.actor_unit_name}` : ""}
                        </td>
                      </tr>
                    ))}
                    {audit.length === 0 && (
                      <tr>
                        <td colSpan={4} className="text-center text-muted py-3">
                          Tidak ada data audit log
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