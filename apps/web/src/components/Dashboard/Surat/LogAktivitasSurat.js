"use client";
import { Card, Table } from "react-bootstrap";
import { useEffect, useState } from "react";

/*
  Komponen ini fetch dari backend:
  GET /api/dashboard/audit-log
  Data contoh:
  [
    {
      user_name: "superadmin",
      action: "disposisi",
      module: "surat_masuk",
      entity_id: 12,
      note: "Diteruskan ke Kabid Mutasi",
      timestamp: "2024-01-04 09:12"
    },
    ...
  ]
*/

export default function LogAktivitasSurat() {
  const [log, setLog] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("token");
    fetch("http://localhost:5000/api/dashboard/audit-log", {
      headers: {
        "Authorization": "Bearer " + token
      }
    })
      .then(res => res.json())
      .then(dt => setLog(dt))
      .catch(() => setLog([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <Card className="mb-4">
      <Card.Body>
        <h5 className="mb-3">Log Aktivitas Terbaru</h5>
        <Table responsive hover size="sm">
          <thead>
            <tr>
              <th>User</th>
              <th>Aksi</th>
              <th>Modul</th>
              <th>Keterangan</th>
              <th>Waktu</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={5}>Memuat log...</td></tr>
            ) : log && log.length ? (
              log.map((row, idx) => (
                <tr key={idx}>
                  <td>{row.user_name}</td>
                  <td>{row.action}</td>
                  <td>{row.module}</td>
                  <td>{row.note}</td>
                  <td>{row.timestamp}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={5}>Belum ada log aktivitas terbaru.</td>
              </tr>
            )}
          </tbody>
        </Table>
      </Card.Body>
    </Card>
  );
}