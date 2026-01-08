//D:\surat-menyurat-monorepo\apps\web\src\components\MasterData\UnitKerjaModal\index.js
"use client";

import { useState, useEffect } from "react";
import { Modal, Button, Form } from "react-bootstrap";

export default function UnitModal({ show, onClose, onSubmit, defaultValue }) {
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [type, setType] = useState("");

  useEffect(() => {
    if (defaultValue) {
      setName(defaultValue.name);
      setSlug(defaultValue.slug);
      setType(defaultValue.type);
    } else {
      setName("");
      setSlug("");
      setType("");
    }
  }, [defaultValue]);

  const handleSubmit = () => {
    onSubmit({ name, slug, type });
  };

  return (
    <Modal show={show} onHide={onClose} centered>
      <div className="modal-content">

        {/* HEADER */}
        <div className="modal-header p-4">
          <h5 className="modal-title">
            {defaultValue ? "Edit Unit Kerja" : "Tambah Unit Kerja"}
          </h5>

          <button
            type="button"
            className="btn-close"
            onClick={onClose}
          ></button>
        </div>

        {/* BODY */}
        <div className="modal-body p-4">

          {/* Jenis Unit */}
          <div className="mb-3">
            <label className="form-label">Jenis Unit</label>
            <select
              className="form-select"
              value={type}
              onChange={(e) => setType(e.target.value)}
            >
              <option value="">Pilih Jenis</option>
              <option value="kepala">Kepala</option>
              <option value="sekretariat">Sekretariat</option>
              <option value="bidang">Bidang</option>
            </select>
          </div>

          {/* Nama Unit */}
          <div className="mb-3">
            <label className="form-label">Nama Unit</label>
            <input
              type="text"
              className="form-control"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          {/* Slug */}
          <div className="mb-3">
            <label className="form-label">Slug</label>
            <input
              type="text"
              className="form-control"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
            />
          </div>

        </div>

        {/* FOOTER */}
        <div className="modal-footer p-4 d-flex justify-content-end gap-2">
          <Button variant="light" onClick={onClose}>
            Batal
          </Button>

          <Button variant="primary" onClick={handleSubmit}>
            Simpan
          </Button>
        </div>

      </div>
    </Modal>
  );
}
