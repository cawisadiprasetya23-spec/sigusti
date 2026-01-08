"use client";

import { Card, Form } from "react-bootstrap";
import { useState } from "react";

export default function FormUbahPassword({ onSubmit }) {
  const [oldPass, setOldPass] = useState("");
  const [newPass, setNewPass] = useState("");
  const [confirmPass, setConfirmPass] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit?.({ oldPass, newPass, confirmPass });
  };

  return (
    <Card className="bg-white border-0 rounded-3 mb-4">
      <Card.Body className="p-4">
        <h4 className="fs-18 mb-4">Ubah Password</h4>

        <Form onSubmit={handleSubmit}>
          {/* Password Lama */}
          <Form.Group className="mb-4">
            <label className="label text-secondary">Password Lama</label>
            <Form.Group>
              <Form.Control
                type="password"
                className="text-dark h-55"
                placeholder="Masukkan password lama"
                value={oldPass}
                onChange={(e) => setOldPass(e.target.value)}
                required
              />
            </Form.Group>
          </Form.Group>

          {/* Password Baru */}
          <Form.Group className="mb-4">
            <label className="label text-secondary">Password Baru</label>
            <Form.Group>
              <Form.Control
                type="password"
                className="text-dark h-55"
                placeholder="Masukkan password baru"
                value={newPass}
                onChange={(e) => setNewPass(e.target.value)}
                required
              />
            </Form.Group>
          </Form.Group>

          {/* Konfirmasi Password */}
          <Form.Group className="mb-4">
            <label className="label text-secondary">Konfirmasi Password</label>
            <Form.Group>
              <Form.Control
                type="password"
                className="text-dark h-55"
                placeholder="Konfirmasi password baru"
                value={confirmPass}
                onChange={(e) => setConfirmPass(e.target.value)}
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
