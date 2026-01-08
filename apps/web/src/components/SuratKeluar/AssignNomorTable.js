// Komponen baru untuk admin assign number
"use client";

import { useState, useEffect, useCallback } from "react";
import { useSession } from "next-auth/react";
import { Button, Table, Badge, Modal } from "react-bootstrap";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE || "http://localhost:5000";

export default function AssignNomorTable() {
  const { data: session } = useSession();
  const token = session?.backendToken;

  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState({ type: "", text: "" });
  const [assigningId, setAssigningId] = useState(null);

  const [previewItem, setPreviewItem] = useState(null);
  const [showPreview, setShowPreview] = useState(false);

  const [confirmItem, setConfirmItem] = useState(null);
  const [showConfirm, setShowConfirm] = useState(false);

  // Auto clear notice
  useEffect(() => {
    if (!notice.text) return;
    const t = setTimeout(() => setNotice({ type: "", text: "" }), 3000);
    return () => clearTimeout(t);
  }, [notice]);

  const fetchData = useCallback(async () => {
    if (!token) return;

    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/surat-keluar?status=nomor_requested`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = await res.json();
      if (json.success) setData(json.data || []);
    } catch (err) {
      console.error("FETCH ERROR:", err);
      setNotice({ type: "danger", text: "Gagal memuat data" });
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleAssign = async () => {
    if (!token || !confirmItem) return;

    setAssigningId(confirmItem.id);

    try {
      const tahun = new Date().getFullYear();
      const res = await fetch(`${API_BASE}/api/surat-keluar/${confirmItem.id}/assign-number`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({ tahun }),
      });

      const json = await res.json();

      if (json.success) {
        setNotice({ type: "success", text: `Nomor assigned: ${json.data.nomor_surat}` });
        setShowConfirm(false);
        fetchData();
      } else {
        setNotice({ type: "danger", text: json.message });
      }
    } catch (err) {
      console.error("ASSIGN ERROR:", err);
      setNotice({ type: "danger", text: "Gagal assign nomor" });
    } finally {
      setAssigningId(null);
    }
  };

  return (
    <>
      {notice.text && (
        <div className={`alert alert-${notice.type} mb-3`}>{notice.text}</div>
      )}

      <Table hover>
        <thead>
          <tr>
            <th>Perihal</th>
            <th>Tujuan</th>
            <th>Status</th>
            <th>Aksi</th>
          </tr>
        </thead>

        <tbody>
          {data.map((item) => (
            <tr key={item.id}>
              <td>{item.perihal}</td>
              <td>{item.tujuan}</td>
              <td>
                <Badge bg="warning">Menunggu Assign</Badge>
              </td>
              <td>
                <Button
                  size="sm"
                  variant="info"
                  className="me-2"
                  onClick={() => {
                    setPreviewItem(item);
                    setShowPreview(true);
                  }}
                >
                  Preview
                </Button>

                <Button
                  size="sm"
                  disabled={assigningId === item.id}
                  onClick={() => {
                    setConfirmItem(item);
                    setShowConfirm(true);
                  }}
                >
                  {assigningId === item.id ? "Memproses..." : "Assign Nomor"}
                </Button>
              </td>
            </tr>
          ))}

          {!data.length && !loading && (
            <tr>
              <td colSpan="4" className="text-center py-4 text-muted">
                Tidak ada surat menunggu penomoran
              </td>
            </tr>
          )}

          {loading && (
            <tr>
              <td colSpan="4" className="text-center py-4 text-muted">
                Memuat...
              </td>
            </tr>
          )}
        </tbody>
      </Table>

      {/* PREVIEW MODAL */}
      <Modal show={showPreview} onHide={() => setShowPreview(false)} size="lg" centered>
        <Modal.Header closeButton>
          <Modal.Title>Preview Surat</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {previewItem && (
            <>
              <p><strong>Perihal:</strong> {previewItem.perihal}</p>
              <p><strong>Tujuan:</strong> {previewItem.tujuan}</p>
              <p><strong>Klasifikasi:</strong> {previewItem.klasifikasi_code} - {previewItem.klasifikasi_name}</p>

              {previewItem.file_konsep_scan && (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() =>
                    window.open(`${API_BASE}/uploads/${previewItem.file_konsep_scan}`, "_blank")
                  }
                >
                  Lihat File Konsep
                </Button>
              )}
            </>
          )}
        </Modal.Body>
      </Modal>

      {/* CONFIRM ASSIGN MODAL */}
      <Modal show={showConfirm} onHide={() => setShowConfirm(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>Konfirmasi Assign Nomor</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {confirmItem && (
            <>
              <p>Anda akan memberikan nomor untuk:</p>
              <p><strong>{confirmItem.perihal}</strong></p>
              <p>Tujuan: {confirmItem.tujuan}</p>
            </>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowConfirm(false)}>
            Batal
          </Button>
          <Button variant="primary" onClick={handleAssign} disabled={assigningId === confirmItem?.id}>
            {assigningId === confirmItem?.id ? "Memproses..." : "Assign Nomor"}
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
}
