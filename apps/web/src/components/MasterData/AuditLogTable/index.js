"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { Card, Table } from "react-bootstrap";

export default function AuditLogTable() {
  const { data: session } = useSession();
  const token = session?.backendToken;

  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const fetchLogs = async () => {
    if (!token) return;
    setLoading(true);
    setError("");

    try {
      const res = await fetch("http://localhost:5000/api/audit-logs", {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();

      if (json.success) {
        setLogs(json.data);
      } else {
        setError("Gagal memuat audit log");
      }
    } catch (err) {
      console.error("GAGAL FETCH AUDIT LOG:", err);
      setError("Terjadi kesalahan saat mengambil data");
    }

    setLoading(false);
  };

  useEffect(() => {
    if (token) fetchLogs();
  }, [token]);

  return (
    <Card className="bg-white border-0 rounded-3">
      <Card.Body className="p-0">
        <div className="default-table-area style-two all-projects">
          <div className="table-responsive">
            {loading ? (
              <p className="text-center py-3">Memuat data...</p>
            ) : error ? (
              <p className="text-center text-danger py-3">{error}</p>
            ) : logs.length === 0 ? (
              <p className="text-center py-3">Belum ada log</p>
            ) : (
              <Table className="align-middle">
                <thead>
                  <tr>
                    <th scope="col">Waktu</th>
                    <th scope="col">Pengguna</th>
                    <th scope="col">Aksi</th>
                    <th scope="col">Target</th>
                    <th scope="col">Deskripsi</th>
                  </tr>
                </thead>
                <tbody>
                  {logs.map((log) => (
                    <tr key={log.id}>
                      <td>{new Date(log.created_at).toLocaleString()}</td>
                      <td>{log.actor_name || `ID ${log.actor_id}`}</td>
                      <td>{log.action}</td>
                      <td>{log.target_user_id ? `User ID ${log.target_user_id}` : "-"}</td>
                      <td>{log.description}</td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            )}
          </div>
        </div>
      </Card.Body>
    </Card>
  );
}
