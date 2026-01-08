"use client";
import { useState } from "react";
import { Modal, Button, Form, Alert, Spinner } from "react-bootstrap";
import { useSession } from "next-auth/react";

export default function UploadTteModal({ show, onClose, surat, onSuccess }) {
  const { data: session } = useSession();
  const token = session?.backendToken;
  const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000";

  const [file, setFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleFileChange = (e) => {
    setError("");
    const f = e.target.files?.[0];
    if (!f) {
      setFile(null);
      return;
    }
    if (f.type !== "application/pdf") {
      setError("File harus berformat PDF.");
      setFile(null);
      return;
    }
    setFile(f);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file || !surat || !token) return;

    setSubmitting(true);
    setError("");

    try {
      const formData = new FormData();
      formData.append("file_tte_pdf", file);

      const res = await fetch(
        `${API_BASE}/api/surat-keluar/${surat.id}/upload-tte-manual`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formData,
        }
      );

      if (!res.ok) {
        const txt = await res.text();
        throw new Error(txt || `Gagal upload TTE: ${res.status}`);
      }

      const json = await res.json();
      if (!json.success) {
        throw new Error(json.message || "Gagal menyimpan file TTE");
      }

      if (onSuccess) onSuccess();
    } catch (err) {
      console.error("Upload TTE error:", err);
      setError(err.message || "Terjadi kesalahan saat upload file TTE");
    } finally {
      setSubmitting(false);
    }
  };

  const handleClose = () => {
    if (submitting) return;
    setFile(null);
    setError("");
    onClose();
  };

  return (
    <Modal show={show} onHide={handleClose} centered>
      <Form onSubmit={handleSubmit}>
        <Modal.Header closeButton>
          <Modal.Title>Upload File TTE (Hasil BSrE)</Modal.Title>
        </Modal.Header>

        <Modal.Body>
          {!surat && (
            <Alert variant="warning" className="text-center">
              Surat tidak ditemukan.
            </Alert>
          )}

          {surat && (
            <>
              <div className="mb-3">
                <div className="fw-bold">{surat.perihal}</div>
                <div className="text-muted">
                  Nomor: {surat.nomor_surat || "-"}
                </div>
              </div>

              {error && <Alert variant="danger">{error}</Alert>}

              <Form.Group controlId="fileTtePdf" className="mb-3">
                <Form.Label>File TTE (PDF hasil dari BSrE)</Form.Label>
                <Form.Control
                  type="file"
                  accept="application/pdf"
                  onChange={handleFileChange}
                  disabled={submitting}
                />
                <Form.Text className="text-muted">
                  Pastikan ini adalah file PDF yang sudah ditandatangani secara elektronik melalui portal BSrE.
                </Form.Text>
              </Form.Group>
            </>
          )}
        </Modal.Body>

        <Modal.Footer>
          <Button variant="secondary" onClick={handleClose} disabled={submitting}>
            Batal
          </Button>
          <Button
            type="submit"
            variant="success"
            disabled={!file || !surat || submitting}
          >
            {submitting ? (
              <>
                <Spinner
                  as="span"
                  animation="border"
                  size="sm"
                  role="status"
                  className="me-2"
                />
                Mengunggah...
              </>
            ) : (
              "Upload & Tandai Selesai TTE"
            )}
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
}
