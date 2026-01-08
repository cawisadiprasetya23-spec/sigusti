//D:\surat-menyurat-monorepo\apps\web\src\components\SuratKeluar\ACCKabanPreviewModal.js
"use client";
import { useState } from "react";
import { Modal, Button, Alert, Spinner } from "react-bootstrap";

export default function ACCKabanPreviewModal({
  show,
  onClose,
  onACC,
  onReject,
  fileUrl,
}) {
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  const handleIframeLoad = () => {
    setLoading(false);
    setLoadError(false);
  };

  const handleIframeError = () => {
    setLoading(false);
    setLoadError(true);
  };

  const isFileAvailable = fileUrl && fileUrl !== "" && fileUrl !== null;

  return (
    <Modal show={show} onHide={onClose} size="xl" centered>
      <Modal.Header closeButton>
        <Modal.Title>Preview Surat – ACC Kepala Badan</Modal.Title>
      </Modal.Header>

      <Modal.Body style={{ minHeight: "620px" }}>
        {!isFileAvailable && (
          <Alert variant="warning" className="text-center">
            File final belum tersedia untuk surat ini.
          </Alert>
        )}

        {isFileAvailable && (
          <>
            {loading && (
              <div className="text-center my-3">
                <Spinner animation="border" variant="primary" />
                <div className="mt-2 text-muted">Memuat dokumen...</div>
              </div>
            )}

            {loadError && (
              <Alert variant="danger" className="text-center">
                Gagal memuat file. Pastikan file tersedia dan dapat diakses.
              </Alert>
            )}

            <iframe
              title="preview"
              src={fileUrl}
              width="100%"
              height="600"
              style={{ border: "1px solid #ccc", display: loadError ? "none" : "block" }}
              onLoad={handleIframeLoad}
              onError={handleIframeError}
            />
          </>
        )}
      </Modal.Body>

      <Modal.Footer>
        <Button
          variant="danger"
          onClick={onReject}
          disabled={!isFileAvailable}
        >
          Tolak
        </Button>

        <Button
          variant="success"
          onClick={onACC}
          disabled={!isFileAvailable}
        >
          ACC & Proses TTE
        </Button>
      </Modal.Footer>
    </Modal>
  );
}
