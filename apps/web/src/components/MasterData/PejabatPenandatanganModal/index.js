"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { Modal, Button, Form } from "react-bootstrap";

export default function PejabatPenandatanganModal({
  show,
  onClose,
  onSubmit,
  defaultValue,
}) {
  const { data: session } = useSession();
  const token = session?.backendToken;

  const [form, setForm] = useState({
    nama: "",
    nip: "",
    jabatan: "",
    unit_kerja_id: "",
    aktif: true,
  });

  const [units, setUnits] = useState([]);
  const [loadingUnits, setLoadingUnits] = useState(false);

  // ============================
  // FETCH UNIT KERJA (DENGAN TOKEN)
  // ============================
  const fetchUnits = async () => {
    if (!token) return;

    setLoadingUnits(true);

    try {
      const res = await fetch("http://localhost:5000/api/units", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const json = await res.json();
      if (json.success) setUnits(json.data);
    } catch (err) {
      console.error("GAGAL FETCH UNIT:", err);
    }

    setLoadingUnits(false);
  };

  useEffect(() => {
    if (token) fetchUnits();
  }, [token]);

  // ============================
  // SET FORM SAAT EDIT
  // ============================
  useEffect(() => {
    if (defaultValue) {
      setForm({
        nama: defaultValue.nama,
        nip: defaultValue.nip || "",
        jabatan: defaultValue.jabatan,
        unit_kerja_id: defaultValue.unit_kerja_id,
        aktif: defaultValue.aktif,
      });
    } else {
      setForm({
        nama: "",
        nip: "",
        jabatan: "",
        unit_kerja_id: "",
        aktif: true,
      });
    }
  }, [defaultValue]);

  // ============================
  // HANDLE INPUT
  // ============================
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  // ============================
  // SUBMIT
  // ============================
  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(form);
  };

  return (
    <Modal show={show} onHide={onClose} centered>
      <Form onSubmit={handleSubmit}>
        <Modal.Header closeButton>
          <Modal.Title>
            {defaultValue ? "Ubah Pejabat Penandatangan" : "Tambah Pejabat Penandatangan"}
          </Modal.Title>
        </Modal.Header>

        <Modal.Body>
          <Form.Group className="mb-3">
            <Form.Label>Nama</Form.Label>
            <Form.Control
              type="text"
              name="nama"
              value={form.nama}
              onChange={handleChange}
              required
            />
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>NIP</Form.Label>
            <Form.Control
              type="text"
              name="nip"
              value={form.nip}
              onChange={handleChange}
            />
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Jabatan</Form.Label>
            <Form.Control
              type="text"
              name="jabatan"
              value={form.jabatan}
              onChange={handleChange}
              required
            />
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Unit Kerja</Form.Label>
            <Form.Select
              name="unit_kerja_id"
              value={form.unit_kerja_id}
              onChange={handleChange}
              required
            >
              <option value="">-- Pilih Unit Kerja --</option>

              {loadingUnits ? (
                <option value="">Memuat...</option>
              ) : (
                units.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name}
                  </option>
                ))
              )}
            </Form.Select>
          </Form.Group>

          <Form.Check
            type="switch"
            name="aktif"
            label="Aktif"
            checked={form.aktif}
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
