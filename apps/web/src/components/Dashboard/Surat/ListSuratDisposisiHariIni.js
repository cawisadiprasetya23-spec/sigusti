"use client";
import { Card, Table } from "react-bootstrap";
import { useEffect, useState } from "react";

/*
  Komponen ini fetch dari backend:
  GET /api/dashboard/disposisi-hari-ini
  Backend return data:
  [
    { 
      agenda_number: "AG-001",
      subject: "Permohonan Cuti",
      disposisi_to: "Kepala Bidang",
      disposisi_time: "2024-01-04 08:53",
      note: "Segera proses"
    },
    ...
  ]
*/

export default function ListSuratDisposisiHariIni() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("token");
    fetch("http://localhost:5000/api/dashboard/disposisi-hari-ini", {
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
        <h5 className="mb-3">Surat Sudah Disposisi Hari Ini</h5>
        <Table responsive hover size="sm">
          <thead>
            <tr>
              <th>No Agenda</th>
              <th>Perihal</th>
              <th>Ke</th>
              <th>Waktu Disposisi</th>
              <th>Catatan</th>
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
                  <td>{row.disposisi_to}</td>
                  <td>{row.disposisi_time}</td>
                  <td>{row.note}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={5}>Belum ada disposisi hari ini.</td>
              </tr>
            )}
          </tbody>
        </Table>
      </Card.Body>
    </Card>
  );
}