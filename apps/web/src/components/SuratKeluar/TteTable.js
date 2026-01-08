//D:\surat-menyurat-monorepo\apps\web\src\components\SuratKeluar\TteTable.js
"use client";
import { useEffect, useState } from "react";
import { Table, Button, Badge, Spinner, Alert } from "react-bootstrap";
import { useSession } from "next-auth/react";

export default function TteTable() {
  const { data: session } = useSession();
  const token = session?.backendToken;
  const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000";

  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const fetchData = async () => {
    if (!token) return;
    setLoading(true);
    setError("");

    try {
      const res = await fetch(`${API_BASE}/api/surat-keluar/tte`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.ok) {
        setError(`Gagal fetch data: ${res.status}`);
        return;
      }

      const json = await res.json();
      if (json.success) {
        setData(json.data);
      } else {
        setError(json.message || "Gagal memuat antrian TTE");
      }
    } catch (err) {
      console.error("Fetch error:", err);
      setError("Terjadi kesalahan saat mengambil data TTE");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [token]);

  const handleStart = async (id) => {
    try {
      await fetch(`${API_BASE}/api/surat-keluar/tte/${id}/start`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
    } catch (err) {
      console.error("Error mulai TTE:", err);
    } finally {
      fetchData();
    }
  };

  const handleDone = async (id) => {
    try {
      await fetch(`${API_BASE}/api/surat-keluar/tte/${id}/done`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ file_tte_path: `uploads/tte/surat_${id}.pdf` }),
      });
    } catch (err) {
      console.error("Error selesai TTE:", err);
    } finally {
      fetchData();
    }
  };

  return (
    <>
      <h5 className="mb-3">Antrian TTE</h5>

      {loading && (
        <div className="text-center my-4">
          <Spinner animation="border" variant="primary" />
        </div>
      )}

      {error && <Alert variant="danger">{error}</Alert>}

      {!loading && !error && (
        <Table hover responsive>
          <thead>
            <tr>
              <th>Perihal</th>
              <th>Nomor Surat</th>
              <th>Status</th>
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {data.length === 0 ? (
              <tr>
                <td colSpan={4} className="text-center text-muted">
                  Belum ada surat dalam antrian TTE
                </td>
              </tr>
            ) : (
              data.map((item) => (
                <tr key={item.id}>
                  <td>{item.perihal}</td>
                  <td>{item.nomor_surat}</td>
                  <td>
                    {item.status === "acc" && <Badge bg="warning">Menunggu TTE</Badge>}
                    {item.status === "tte_progress" && <Badge bg="info">Proses TTE</Badge>}
                  </td>
                  <td>
                    {item.status === "acc" && (
                      <Button size="sm" onClick={() => handleStart(item.id)}>
                        Mulai TTE
                      </Button>
                    )}
                    {item.status === "tte_progress" && (
                      <Button size="sm" variant="success" onClick={() => handleDone(item.id)}>
                        Tandai Selesai TTE
                      </Button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </Table>
      )}
    </>
  );
}
