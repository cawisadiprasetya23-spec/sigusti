"use client";
import { useEffect, useState } from "react";
import { Table, Badge, Spinner, Alert, Button } from "react-bootstrap";
import { useSession } from "next-auth/react";
import TTEPreviewModal from "./TTEPreviewModal";

export default function SignedTable() {
  const { data: session } = useSession();
  const token = session?.backendToken;
  const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000";

  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Modal state
  const [showPreview, setShowPreview] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);

  const fetchData = async () => {
    if (!token) return;
    setLoading(true);
    setError("");

    try {
      const res = await fetch(`${API_BASE}/api/surat-keluar/signed`, {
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
        setError(json.message || "Gagal memuat surat tertandatangani");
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
      <h5 className="mb-3">Surat Tertandatangani (SIGNED)</h5>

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
              <th>Waktu TTE</th>
              <th>File TTE</th>
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {data.length === 0 ? (
              <tr>
                <td colSpan={5} className="text-center text-muted">
                  Belum ada surat yang selesai TTE
                </td>
              </tr>
            ) : (
              data.map((item) => (
                <tr key={item.id}>
                  <td>{item.perihal}</td>
                  <td>{item.nomor_surat}</td>
                  <td>{formatDate(item.tte_done_at)}</td>
                  <td>
                    {item.file_tte_pdf ? (
                      <Badge bg="success">Tersedia</Badge>
                    ) : (
                      <Badge bg="secondary">Tidak Ada</Badge>
                    )}
                  </td>
                  <td>
                    {item.file_tte_pdf && (
                      <>
                        <Button
                          size="sm"
                          variant="primary"
                          className="me-2"
                          onClick={() => {
                            setSelectedFile(`${API_BASE}/${item.file_tte_pdf}`);
                            setShowPreview(true);
                          }}
                        >
                          Preview
                        </Button>

                        <Button
                          size="sm"
                          variant="success"
                          onClick={() =>
                            window.open(`${API_BASE}/${item.file_tte_pdf}`, "_blank")
                          }
                        >
                          Download
                        </Button>
                      </>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </Table>
      )}

      {/* Modal Preview */}
      <TTEPreviewModal
        show={showPreview}
        onClose={() => setShowPreview(false)}
        fileUrl={selectedFile}
      />
    </>
  );
}
