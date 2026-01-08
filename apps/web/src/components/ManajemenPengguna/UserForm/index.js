"use client";

import { Card, Form } from "react-bootstrap";
import { useState } from "react";

export default function UserForm({ defaultValue = {}, onSubmit }) {
  const [name, setName] = useState(defaultValue.name || "");
  const [username, setUsername] = useState(defaultValue.username || "");
  const [role, setRole] = useState(defaultValue.role || "");

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit?.({ name, username, role });
  };

  return (
    <Card className="bg-white border-0 rounded-3 mb-4">
      <Card.Body className="p-4">
        <h4 className="fs-18 mb-4">Form User</h4>

        <Form onSubmit={handleSubmit}>
          {/* Nama */}
          <Form.Group className="mb-4">
            <label className="label text-secondary">Nama Lengkap</label>
            <Form.Group>
              <Form.Control
                type="text"
                className="text-dark h-55"
                placeholder="Masukkan nama lengkap"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </Form.Group>
          </Form.Group>

          {/* Username */}
          <Form.Group className="mb-4">
            <label className="label text-secondary">Username</label>
            <Form.Group>
              <Form.Control
                type="text"
                className="text-dark h-55"
                placeholder="Masukkan username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
            </Form.Group>
          </Form.Group>

          {/* Role */}
          <Form.Group className="mb-4">
            <label className="label text-secondary">Role</label>
            <Form.Group>
              <Form.Select
                className="text-dark h-55"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                required
              >
                <option value="">Pilih Role</option>
                <option value="SuperAdmin">SuperAdmin</option>
                <option value="Admin BKPSDM">Admin BKPSDM</option>
                <option value="Operator BKPSDM">Operator BKPSDM</option>
                <option value="Kepala Bidang">Kepala Bidang</option>
                <option value="Sekretaris">Sekretaris</option>
                <option value="Kepala Badan">Kepala Badan</option>
              </Form.Select>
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
