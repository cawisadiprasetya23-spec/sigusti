"use client";

import { Modal, Form } from "react-bootstrap";
import { useState } from "react";

export default function UserPhotoModal({ show, onClose, user, refresh, showAlert }) {
  const [file, setFile] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!file) {
      showAlert("danger", "Pilih foto terlebih dahulu");
      return;
    }

    const formData = new FormData();
    formData.append("photo", file);

    try {
      await fetch(`http://localhost:5000/api/users/${user.id}/photo`, {
        method: "PUT",
        body: formData,
      });

      showAlert("success", "Foto berhasil diupload");
      refresh();
      onClose();
    } catch (err) {
      showAlert("danger", "Gagal upload foto");
    }
  };

  return (
    <Modal show={show} onHide={onClose} centered>
      <Modal.Header closeButton>
        <Modal.Title className="fs-18">Upload Foto User</Modal.Title>
      </Modal.Header>

      <Modal.Body>
        <Form onSubmit={handleSubmit}>
          <Form.Group className="mb-3">
            <label className="label text-secondary">Pilih Foto</label>
            <Form.Control
              type="file"
              accept="image/*"
              className="h-55"
              onChange={(e) => setFile(e.target.files[0])}
              required
            />
          </Form.Group>

          <div className="d-flex justify-content-end gap-2">
            <button
              type="button"
              className="btn btn-danger bg-danger bg-opacity-10 text-danger border-0 fw-semibold py-2 px-4"
              onClick={onClose}
            >
              Batal
            </button>

            <button
              type="submit"
              className="btn btn-primary bg-primary bg-opacity-10 text-primary border-0 fw-semibold py-2 px-4"
            >
              Upload
            </button>
          </div>
        </Form>
      </Modal.Body>
    </Modal>
  );
}
