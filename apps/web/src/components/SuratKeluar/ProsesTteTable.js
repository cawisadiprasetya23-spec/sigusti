"use client";
import { useEffect, useState } from "react";
import { Table, Button, Badge, Spinner, Alert } from "react-bootstrap";
import { useSession } from "next-auth/react";
import FinalPreviewModal from "./FinalPreviewModal";
import UploadTteModal from "./UploadTteModal";

export default function ProsesTteTable() {
  const { data: session } = useSession();
  const token = session?.backendToken;
  const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000";

  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [showPreview, setShowPreview] = useState(false);
  const [previewFileUrl, setPreviewFileUrl] = useState(null);

  const [showUploadTte, setShowUploadTte] = useState(false);
  const [selectedSurat, setSelectedSurat] = useState(null);

  const fetchData = async () => {
    if (!token) return;
    setLoading(true);
    setError("");

    try {
      const res = await fetch(`${API_BASE}/api/surat-keluar/proses-tte`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.ok) {
        setError(`Gagal memuat data: ${res.status}`);
        return;
      }

      const json = await res.json();
      if (json.success) {
        setData(json.data || []);
      } else {
        setError(json.message || "Gagal memuat daftar surat untuk TTE");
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

  const handleOpenPreview = (fileFinalPdf) => {
    if (!fileFinalPdf) return;
    setPreviewFileUrl(`${API_BASE}/${fileFinalPdf}`);
    setShowPreview(true);
  };

  const handleOpenUploadTte = (surat) => {
    setSelectedSurat(surat);
    setShowUploadTte(true);
  };

  const handleUploadSuccess = () => {
    setShowUploadTte(false);
    setSelectedSurat(null);
    fetchData();
  };

  const formatDate = (dateString) => {
    if (!dateString) return "-";
    const d = new Date(dateString);
    return d.toLocaleString("id-ID", {
      day: "2-digit",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <>
      <h5 className="mb-3">Proses TTE Manual (via BSrE)</h5>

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
              <th>Tanggal ACC</th>
              <th>File Final</th>
              <th>Status</th>
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {data.length === 0 ? (
              <tr>
                <td colSpan={6} className="text-center text-muted">
                  Belum ada surat yang siap diproses TTE
                </td>
              </tr>
            ) : (
              data.map((item) => (
                <tr key={item.id}>
                  <td>{item.perihal}</td>
                  <td>{item.nomor_surat}</td>
                  <td>{formatDate(item.acc_done_at)}</td>
                  <td>
                    {item.file_final_pdf ? (
                      <Button
                        size="sm"
                        variant="outline-primary"
                        onClick={() => handleOpenPreview(item.file_final_pdf)}
                      >
                        Preview Final
                      </Button>
                    ) : (
                      <Badge bg="secondary">Belum Ada</Badge>
                    )}
                  </td>
                  <td>
                    {item.status === "acc" && (
                      <Badge bg="warning" text="dark">
                        Siap TTE
                      </Badge>
                    )}
                    {item.status === "tte_progress" && (
                      <Badge bg="info">Dalam Proses TTE</Badge>
                    )}
                  </td>
                  <td>
                    <Button
                      size="sm"
                      variant="success"
                      disabled={!item.file_final_pdf}
                      onClick={() => handleOpenUploadTte(item)}
                    >
                      Upload File TTE (BSrE)
                    </Button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </Table>
      )}

      <FinalPreviewModal
        show={showPreview}
        onClose={() => setShowPreview(false)}
        fileUrl={previewFileUrl}
      />

      <UploadTteModal
        show={showUploadTte}
        onClose={() => setShowUploadTte(false)}
        surat={selectedSurat}
        onSuccess={handleUploadSuccess}
      />
    </>
  );
}
