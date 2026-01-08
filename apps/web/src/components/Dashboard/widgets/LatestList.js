"use client";

import Link from "next/link";
import { Card, Table } from "react-bootstrap";

function dmy(input) {
  if (!input) return "-";
  const d = new Date(input);
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const yyyy = d.getFullYear();
  return `${dd}-${mm}-${yyyy}`;
}

export default function LatestList({ title, rows }) {
  return (
    <Card className="bg-white border-0 rounded-3">
      <Card.Body>
        <div className="fw-semibold mb-2">{title}</div>
        <div className="table-responsive">
          <Table className="align-middle mb-0">
            <thead>
              <tr>
                <th style={{ width: 120 }}>Tanggal</th>
                <th>Perihal</th>
                <th style={{ width: 140 }}>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {(rows || []).map((r) => (
                <tr key={r.id}>
                  <td className="text-muted small">{dmy(r.tanggal_terima)}</td>
                  <td>
                    <div className="fw-semibold">{r.perihal || "-"}</div>
                    <div className="text-muted small">{r.nomor_surat || "-"} • {r.asal_surat || "-"}</div>
                  </td>
                  <td>
                    <Link href={`/dashboard/surat-masuk/${r.id}/monitoring`} className="btn btn-sm btn-outline-secondary">
                      Monitoring
                    </Link>
                  </td>
                </tr>
              ))}
              {(!rows || rows.length === 0) && (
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
  );
}