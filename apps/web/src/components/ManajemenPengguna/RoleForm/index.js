"use client";

import { Card, Form } from "react-bootstrap";
import { useState } from "react";

export default function RoleForm({ defaultValue = "", onSubmit }) {
  const [name, setName] = useState(defaultValue);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit?.(name);
  };

  return (
    <Card className="bg-white border-0 rounded-3 mb-4">
      <Card.Body className="p-4">
        <h4 className="fs-18 mb-4">Form Role</h4>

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

          <div className="d-flex gap-2">
            <button
              type="submit"
              className="btn btn-primary bg-primary bg-opacity-10 text-primary border-0 fw-semibold py-2 px-4"
            >
              Simpan
            </button>
            <button
              type="button"
              className="btn btn-danger bg-danger bg-opacity-10 text-danger border-0 fw-semibold py-2 px-4"
            >
              Batal
            </button>
          </div>
        </Form>
      </Card.Body>
    </Card>
  );
}
