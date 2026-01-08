"use client";

import { Modal, Form } from "react-bootstrap";
import { useState, useEffect } from "react";

export default function RoleModal({ show, onClose, onSubmit, defaultValue }) {
  const [name, setName] = useState("");

  useEffect(() => {
    setName(defaultValue?.name || "");
  }, [defaultValue]);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(name);
  };

  return (
    <Modal show={show} onHide={onClose} centered>
      <Modal.Header closeButton>
        <Modal.Title className="fs-18">
          {defaultValue ? "Edit Role" : "Tambah Role"}
        </Modal.Title>
      </Modal.Header>

      <Modal.Body>
        <Form onSubmit={handleSubmit}>
          <Form.Group className="mb-4">
            <label className="label text-secondary">Nama Role</label>
            <Form.Group>
              <Form.Control
                type="text"
                className="text-dark h-55"
                placeholder="Masukkan nama role"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </Form.Group>
          </Form.Group>

          <div className="d-flex gap-2 justify-content-end">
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
              Simpan
            </button>
          </div>
        </Form>
      </Modal.Body>
    </Modal>
  );
}
