//D:\surat-menyurat-monorepo\apps\web\src\components\SuratKeluar\ACCKabanTable.js
"use client";
import { useEffect, useState } from "react";
import { Table, Button, Badge, Spinner, Alert } from "react-bootstrap";
import { useSession } from "next-auth/react";
import ACCKabanPreviewModal from "./ACCKabanPreviewModal";

export default function ACCKabanTable() {
  const { data: session } = useSession();
  const token = session?.backendToken;
  const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000";

  const [data, setData] = useState([]);
  const [selected, setSelected] = useState(null);
  const [showPreview, setShowPreview] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const fetchData = async () => {
    if (!token) return;
    setLoading(true);
    setError("");

    try {
      const res = await fetch(`${API_BASE}/api/surat-keluar/acc-kaban`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.ok) {
        setError(`Gagal fetch data: ${res.status}`);
        return;
      }

      const json = await res.json();
      console.log("Response ACC:", json);

      if (json.success) {
        setData(json.data);
      } else {
        setError(json.message || "Gagal memuat data ACC");
      }
    } catch (err) {
      console.error("Fetch error:", err);
      setError("Terjadi kesalahan saat mengambil data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [token]);

  const handleOpen = (item) => {
    setSelected(item);
    setShowPreview(true);
  };

  const handleACC = async () => {
    if (!selected?.id) {
      console.warn("ID surat tidak tersedia untuk ACC");
      return;
    }

    try {
      const res = await fetch(`${API_BASE}/api/surat-keluar/acc-kaban/${selected.id}/acc`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });

      const json = await res.json();
      if (!json.success) {
        console.error("ACC gagal:", json.message);
      }
    } catch (err) {
      console.error("Error ACC:", err);
    } finally {
      setShowPreview(false);
      fetchData();
    }
  };

  const handleReject = async (note) => {
    if (!selected?.id) {
      console.warn("ID surat tidak tersedia untuk penolakan");
      return;
    }

    try {
      const res = await fetch(`${API_BASE}/api/surat-keluar/acc-kaban/${selected.id}/reject`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ note }),
      });

      const json = await res.json();
      if (!json.success) {
        console.error("Penolakan gagal:", json.message);
      }
    } catch (err) {
      console.error("Error reject:", err);
    } finally {
      setShowPreview(false);
      fetchData();
    }
  };

  return (
    <>
      <h5 className="mb-3">ACC Kepala Badan</h5>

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
                  Belum ada surat menunggu ACC
                </td>
              </tr>
            ) : (
              data.map((item) => (
                <tr key={item.id}>
                  <td>{item.perihal}</td>
                  <td>{item.nomor_surat}</td>
                  <td>
                    <Badge bg="warning">Menunggu ACC</Badge>
                  </td>
                  <td>
                    <Button size="sm" onClick={() => handleOpen(item)}>
                      Preview & ACC
                    </Button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </Table>
      )}

      <ACCKabanPreviewModal
        show={showPreview}
        onClose={() => setShowPreview(false)}
        onACC={handleACC}
        onReject={() => handleReject("Ditolak oleh Kepala Badan")}
        fileUrl={
          selected?.file_final_pdf
            ? `${API_BASE}/uploads/${selected.file_final_pdf}`
            : null
        }
        
      />
    </>
  );
}

