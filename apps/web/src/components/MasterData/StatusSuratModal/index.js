"use client";

import { useEffect, useState } from "react";
import { Modal, Button, Form } from "react-bootstrap";

export default function StatusSuratModal({
  show,
  onClose,
  onSubmit,
  defaultValue,
}) {
  const [form, setForm] = useState({
    code: "",
    name: "",
    description: "",
    sort_order: 0,
    is_active: true,
  });

  useEffect(() => {
    if (defaultValue) {
      setForm(defaultValue);
    } else {
      setForm({
        code: "",
        name: "",
        description: "",
        sort_order: 0,
        is_active: true,
      });
    }
  }, [defaultValue]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(form);
  };

  return (
    <Modal show={show} onHide={onClose} centered>
      <Form onSubmit={handleSubmit}>
        <Modal.Header closeButton>
          <Modal.Title>
            {defaultValue ? "Ubah Status Surat" : "Tambah Status Surat"}
          </Modal.Title>
        </Modal.Header>

        <Modal.Body>
          <Form.Group className="mb-3">
            <Form.Label>Kode</Form.Label>
            <Form.Control
              type="text"
              name="code"
              value={form.code}
              onChange={handleChange}
              required
            />
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Nama</Form.Label>
            <Form.Control
              type="text"
              name="name"
              value={form.name}
              onChange={handleChange}
              required
            />
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Deskripsi</Form.Label>
            <Form.Control
              as="textarea"
              name="description"
              value={form.description}
              onChange={handleChange}
            />
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Urutan</Form.Label>
            <Form.Control
              type="number"
              name="sort_order"
              value={form.sort_order}
              onChange={handleChange}
            />
          </Form.Group>

          <Form.Check
            type="switch"
            name="is_active"
            label="Aktif"
            checked={form.is_active}
            onChange={handleChange}
          />
        </Modal.Body>

        <Modal.Footer>
          <Button variant="light" onClick={onClose}>
            Batal
          </Button>
          <Button type="submit" variant="primary">
            Simpan
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
}
