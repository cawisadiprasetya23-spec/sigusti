// components/MasterData/SifatSuratModal/index.js
"use client";

import { useEffect, useState } from "react";
import { Modal, Button, Form } from "react-bootstrap";

export default function SifatSuratModal({ show, onClose, onSubmit, defaultValue }) {
  const [form, setForm] = useState({
    code: "",
    name: "",
    description: "",
    is_urgent: false,
    is_confidential: false,
    sort_order: 0,
    is_active: true,
  });

  useEffect(() => {
    if (defaultValue) {
      setForm({
        code: defaultValue.code || "",
        name: defaultValue.name || "",
        description: defaultValue.description || "",
        is_urgent: !!defaultValue.is_urgent,
        is_confidential: !!defaultValue.is_confidential,
        sort_order: defaultValue.sort_order || 0,
        is_active: defaultValue.is_active !== undefined ? !!defaultValue.is_active : true,
      });
    } else {
      setForm({
        code: "",
        name: "",
        description: "",
        is_urgent: false,
        is_confidential: false,
        sort_order: 0,
        is_active: true,
      });
    }
  }, [defaultValue, show]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      ...form,
      code: form.code.trim().toUpperCase(),
      sort_order: Number(form.sort_order) || 0,
    });
  };

  return (
    <Modal show={show} onHide={onClose} centered>
      <Form onSubmit={handleSubmit}>
        <Modal.Header closeButton>
          <Modal.Title>
            {defaultValue ? "Ubah Sifat Surat" : "Tambah Sifat Surat"}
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
              placeholder="Misal: B, S, SS, R"
              maxLength={10}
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
              placeholder="Misal: Biasa, Segera, Rahasia"
              required
            />
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Deskripsi</Form.Label>
            <Form.Control
              as="textarea"
              rows={3}
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="Penjelasan singkat tentang penggunaan sifat ini"
            />
          </Form.Group>

          <div className="d-flex gap-3 mb-3">
            <Form.Check
              type="switch"
              id="is_urgent"
              name="is_urgent"
              label="Berpengaruh ke urgensi"
              checked={form.is_urgent}
              onChange={handleChange}
            />
            <Form.Check
              type="switch"
              id="is_confidential"
              name="is_confidential"
              label="Bersifat rahasia"
              checked={form.is_confidential}
              onChange={handleChange}
            />
          </div>

          <Form.Group className="mb-3">
            <Form.Label>Urutan Tampil</Form.Label>
            <Form.Control
              type="number"
              name="sort_order"
              value={form.sort_order}
              onChange={handleChange}
              min={0}
            />
          </Form.Group>

          <Form.Check
            type="switch"
            id="is_active"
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
