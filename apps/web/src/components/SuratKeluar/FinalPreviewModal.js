"use client";
import { Modal, Button, Spinner, Alert } from "react-bootstrap";
import { useState, useEffect } from "react";

export default function FinalPreviewModal({ show, onClose, fileUrl }) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!show) {
      setLoading(true);
      setError(false);
    }
  }, [show]);

  const handleLoad = () => {
    setLoading(false);
    setError(false);
  };

  const handleError = () => {
    setLoading(false);
    setError(true);
  };

  return (
    <Modal show={show} onHide={onClose} size="xl" centered>
      <Modal.Header closeButton>
        <Modal.Title>Preview Surat Final</Modal.Title>
      </Modal.Header>

      <Modal.Body style={{ minHeight: "620px" }}>
        {!fileUrl && (
          <Alert variant="warning" className="text-center">
            File final belum tersedia.
          </Alert>
        )}

        {fileUrl && (
          <>
            {loading && !error && (
              <div className="text-center my-3">
                <Spinner animation="border" />
                <div className="mt-2 text-muted">Memuat dokumen...</div>
              </div>
            )}

            {error && (
              <Alert variant="danger" className="text-center">
                Gagal memuat file final.
              </Alert>
            )}

            <iframe
              title="preview-final"
              src={fileUrl}
              width="100%"
              height="600"
              style={{ border: "1px solid #ccc", display: error ? "none" : "block" }}
              onLoad={handleLoad}
              onError={handleError}
            />
          </>
        )}
      </Modal.Body>

      <Modal.Footer>
        {fileUrl && (
          <Button variant="primary" onClick={() => window.open(fileUrl, "_blank")}>
            Download Final PDF
          </Button>
        )}
        <Button variant="secondary" onClick={onClose}>
          Tutup
        </Button>
      </Modal.Footer>
    </Modal>
  );
}
