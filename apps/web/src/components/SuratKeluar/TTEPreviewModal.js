"use client";
import { Modal, Button, Spinner, Alert } from "react-bootstrap";
import { useState } from "react";

export default function TTEPreviewModal({ show, onClose, fileUrl }) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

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
        <Modal.Title>Preview Surat TTE</Modal.Title>
      </Modal.Header>

      <Modal.Body style={{ minHeight: "620px" }}>
        {!fileUrl && (
          <Alert variant="warning" className="text-center">
            File TTE belum tersedia.
          </Alert>
        )}

        {fileUrl && (
          <>
            {loading && (
              <div className="text-center my-3">
                <Spinner animation="border" />
                <div className="mt-2 text-muted">Memuat dokumen...</div>
              </div>
            )}

            {error && (
              <Alert variant="danger" className="text-center">
                Gagal memuat file TTE.
              </Alert>
            )}

            <iframe
              title="preview-tte"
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
          <Button variant="success" onClick={() => window.open(fileUrl, "_blank")}>
            Download TTE
          </Button>
        )}
        <Button variant="secondary" onClick={onClose}>
          Tutup
        </Button>
      </Modal.Footer>
    </Modal>
  );
}
