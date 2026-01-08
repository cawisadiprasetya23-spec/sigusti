"use client";
import { Card, Table } from "react-bootstrap";
import { useEffect, useState } from "react";

/*
  Komponen ini fetch dari backend:
  GET /api/dashboard/surat-masuk-terbaru
  Backend return contoh data:
  [
    {
      agenda_number: "AG-002",
      subject: "Permohonan Kenaikan Pangkat",
      received_at: "2024-01-04",
      from_unit: "BKPSDM",
      status: "Menunggu Disposisi"
    },
    ...
  ]
*/

export default function ListSuratMasukTerbaru() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("token");
    fetch("http://localhost:5000/api/dashboard/surat-masuk-terbaru", {
      headers: {
        "Authorization": "Bearer " + token
      }
    })
      .then(res => res.json())
      .then(dt => setData(dt))
      .catch(() => setData([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <Card className="mb-4">
      <Card.Body>
        <h5 className="mb-3">10 Surat Masuk Terbaru</h5>
        <Table responsive hover size="sm">
          <thead>
            <tr>
              <th>No Agenda</th>
              <th>Perihal</th>
              <th>Tanggal Terima</th>
              <th>Dari Unit</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={5}>Memuat...</td></tr>
            ) : data && data.length ? (
              data.map((row, idx) => (
                <tr key={idx}>
                  <td>{row.agenda_number}</td>
                  <td>{row.subject}</td>
                  <td>{row.received_at}</td>
                  <td>{row.from_unit}</td>
                  <td>{row.status}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={5}>Belum ada surat masuk baru.</td>
              </tr>
            )}
          </tbody>
        </Table>
      </Card.Body>
    </Card>
  );
}