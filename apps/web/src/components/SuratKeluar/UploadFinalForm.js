//D:\surat-menyurat-monorepo\apps\web\src\components\SuratKeluar\UploadFinalForm.js
// D:\surat-menyurat-monorepo\apps\web\src\components\SuratKeluar\UploadFinalForm.js
"use client";

import { useState } from "react";
import { Modal, Form, Button } from "react-bootstrap";
import { useSession } from "next-auth/react";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE || "http://localhost:5000";

export default function UploadFinalForm({ show, onClose, onSubmit, defaultValue }) {
  const { data: session } = useSession();
  const token = session?.backendToken;

  const [pdfFinal, setPdfFinal] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const handleFile = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.type !== "application/pdf") {
      alert("File harus PDF");
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      alert("Ukuran maksimal 10MB");
      return;
    }

    setPdfFinal(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!pdfFinal) {
      alert("PDF Final wajib di-upload");
      return;
    }

    if (!token) {
      alert("Sesi login sudah habis. Silakan login ulang.");
      return;
    }

    setSubmitting(true);

    try {
      const formData = new FormData();
      formData.append("file_final_pdf", pdfFinal);

      const res = await fetch(
        `${API_BASE}/api/surat-keluar/${defaultValue.id}/upload-final`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formData,
        }
      );

      const json = await res.json();

      if (!json.success) {
        alert(json.message || "Gagal upload");
        return;
      }

      onSubmit?.();
      onClose?.();
    } catch (err) {
      console.error("UPLOAD ERROR:", err);
      alert("Gagal upload");
    } finally {
      setSubmitting(false);
    }
  };

  const previewUrl = defaultValue?.file_final_pdf
    ? `${API_BASE}/uploads/${defaultValue.file_final_pdf}`
    : null;

  return (
    <Modal show={show} onHide={onClose} size="md" centered>
      <Form onSubmit={handleSubmit}>
        <Modal.Header closeButton>
          <Modal.Title>Upload Surat Keluar Final Bernomor</Modal.Title>
        </Modal.Header>

        <Modal.Body>
          {previewUrl && (
            <div className="mb-3">
              <Button
                variant="info"
                size="sm"
                onClick={() => window.open(previewUrl, "_blank")}
              >
                Preview File Final Lama
              </Button>
            </div>
          )}

          <Form.Group>
            <Form.Label>File PDF Final *</Form.Label>
            <Form.Control
              type="file"
              accept=".pdf"
              onChange={handleFile}
              required
            />
          </Form.Group>
        </Modal.Body>

        <Modal.Footer>
          <Button variant="secondary" onClick={onClose} disabled={submitting}>
            Batal
          </Button>
          <Button variant="primary" type="submit" disabled={submitting}>
            {submitting ? "Mengupload..." : "Upload"}
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
}

