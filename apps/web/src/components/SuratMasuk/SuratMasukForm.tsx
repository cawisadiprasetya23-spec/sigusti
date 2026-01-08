"use client";

import React, { useEffect, useState } from "react";
import { Modal, Form, Button, Spinner } from "react-bootstrap";
import Select from "react-select";
import KlasifikasiDropdown from "./KlasifikasiDropdown";

interface Option {
  label: string;
  value: number;
}

interface SuratMasukFormState {
  nomor_agenda: string;
  tanggal_terima: string;
  tanggal_surat: string;
  nomor_surat: string;
  asal_surat: string;
  perihal: string;
  jenis_surat_id: number | null;
  media_surat_id: number | null;
  sifat_surat_id: number | null;
  unit_tujuan_id: number | null;
  status_surat_id: number | null;
  klasifikasi_id: number | null;
  lampiran: string | null;
  file_surat: File | null;
}

interface Props {
  show: boolean;
  onClose: () => void;
  onSubmit: (data: SuratMasukFormState) => void;
  editData?: any;
  token?: string;
  oldFile?: string | null;
  jenisOptions: Option[];
  mediaOptions: Option[];
  sifatOptions: Option[];
  unitOptions: Option[];
  loadingMasters: boolean;
}

export default function SuratMasukForm({
  show,
  onClose,
  onSubmit,
  editData,
  token,
  oldFile,
  jenisOptions,
  mediaOptions,
  sifatOptions,
  unitOptions,
  loadingMasters,
}: Props) {
  const [form, setForm] = useState<SuratMasukFormState>({
    nomor_agenda: "",
    tanggal_terima: "",
    tanggal_surat: "",
    nomor_surat: "",
    asal_surat: "",
    perihal: "",
    jenis_surat_id: null,
    media_surat_id: null,
    sifat_surat_id: null,
    unit_tujuan_id: null,
    status_surat_id: 1,
    klasifikasi_id: null,
    lampiran: "",
    file_surat: null,
  });

  const [errors, setErrors] = useState<Partial<Record<keyof SuratMasukFormState, string>>>({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (editData) {
      setForm({
        nomor_agenda: editData.nomor_agenda || "",
        tanggal_terima: editData.tanggal_terima
          ? editData.tanggal_terima.substring(0, 10)
          : "",
        tanggal_surat: editData.tanggal_surat
          ? editData.tanggal_surat.substring(0, 10)
          : "",
        nomor_surat: editData.nomor_surat || "",
        asal_surat: editData.asal_surat || "",
        perihal: editData.perihal || "",
        jenis_surat_id: editData.jenis_surat_id || null,
        media_surat_id: editData.media_surat_id || null,
        sifat_surat_id: editData.sifat_surat_id || null,
        unit_tujuan_id: editData.unit_tujuan_id || null,
        status_surat_id: editData.status_surat_id ?? 1,
        klasifikasi_id: editData.klasifikasi_id || null,
        lampiran: editData.lampiran || "",
        file_surat: null,
      });
      setErrors({});
    } else {
      setForm({
        nomor_agenda: "",
        tanggal_terima: "",
        tanggal_surat: "",
        nomor_surat: "",
        asal_surat: "",
        perihal: "",
        jenis_surat_id: null,
        media_surat_id: null,
        sifat_surat_id: null,
        unit_tujuan_id: null,
        status_surat_id: 1,
        klasifikasi_id: null,
        lampiran: "",
        file_surat: null,
      });
      setErrors({});
    }
  }, [editData, show]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const handleClose = () => {
    if (!submitting) onClose();
  };

  const handleSave = async () => {
    setSubmitting(true);
    try {
      // di sini bisa kamu sambungkan ke Yup kalau mau
      onSubmit(form);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal show={show} onHide={handleClose} centered size="lg">
      <Modal.Header closeButton>
        <Modal.Title>
          {editData ? "Ubah Surat Masuk" : "Tambah Surat Masuk"}
        </Modal.Title>
      </Modal.Header>

      <Modal.Body>
        {loadingMasters ? (
          <div className="text-center py-5">
            <Spinner animation="border" />
            <div className="mt-3 text-muted">Memuat data...</div>
          </div>
        ) : (
          <Form>
            <h6 className="text-muted mb-3">Informasi Surat</h6>

            <div className="row">
              <div className="col-md-6">
                <Form.Group className="mb-3">
                  <Form.Label>Nomor Agenda</Form.Label>
                  <Form.Control
                    name="nomor_agenda"
                    value={form.nomor_agenda}
                    onChange={handleChange}
                    isInvalid={!!errors.nomor_agenda}
                    readOnly
                  />
                  <Form.Control.Feedback type="invalid">
                    {errors.nomor_agenda}
                  </Form.Control.Feedback>
                </Form.Group>
              </div>

              <div className="col-md-6">
                <Form.Group className="mb-3">
                  <Form.Label>Nomor Surat</Form.Label>
                  <Form.Control
                    name="nomor_surat"
                    value={form.nomor_surat}
                    onChange={handleChange}
                    isInvalid={!!errors.nomor_surat}
                    required
                  />
                  <Form.Control.Feedback type="invalid">
                    {errors.nomor_surat}
                  </Form.Control.Feedback>
                </Form.Group>
              </div>
            </div>

            <div className="row">
              <div className="col-md-6">
                <Form.Group className="mb-3">
                  <Form.Label>Tanggal Terima</Form.Label>
                  <Form.Control
                    type="date"
                    name="tanggal_terima"
                    value={form.tanggal_terima}
                    onChange={handleChange}
                    isInvalid={!!errors.tanggal_terima}
                    required
                  />
                  <Form.Control.Feedback type="invalid">
                    {errors.tanggal_terima}
                  </Form.Control.Feedback>
                </Form.Group>
              </div>

              <div className="col-md-6">
                <Form.Group className="mb-3">
                  <Form.Label>Tanggal Surat</Form.Label>
                  <Form.Control
                    type="date"
                    name="tanggal_surat"
                    value={form.tanggal_surat}
                    onChange={handleChange}
                    isInvalid={!!errors.tanggal_surat}
                    required
                  />
                  <Form.Control.Feedback type="invalid">
                    {errors.tanggal_surat}
                  </Form.Control.Feedback>
                </Form.Group>
              </div>
            </div>

            <Form.Group className="mb-3">
              <Form.Label>Asal Surat</Form.Label>
              <Form.Control
                name="asal_surat"
                value={form.asal_surat}
                onChange={handleChange}
                isInvalid={!!errors.asal_surat}
                required
              />
              <Form.Control.Feedback type="invalid">
                {errors.asal_surat}
              </Form.Control.Feedback>
            </Form.Group>

            <Form.Group className="mb-4">
              <Form.Label>Perihal</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                name="perihal"
                value={form.perihal}
                onChange={handleChange}
                isInvalid={!!errors.perihal}
                required
              />
              <Form.Control.Feedback type="invalid">
                {errors.perihal}
              </Form.Control.Feedback>
            </Form.Group>

            <h6 className="text-muted mb-3">Metadata Surat</h6>

            <div className="row">
              <div className="col-md-4">
                <Form.Group className="mb-3">
                  <Form.Label>Jenis Surat</Form.Label>
                  <Select
                    options={jenisOptions}
                    value={
                      jenisOptions.find((o) => o.value === form.jenis_surat_id) ||
                      null
                    }
                    onChange={(opt) =>
                      setForm((p) => ({
                        ...p,
                        jenis_surat_id: opt?.value ?? null,
                      }))
                    }
                    placeholder="Pilih jenis surat..."
                  />
                </Form.Group>
              </div>

              <div className="col-md-4">
                <Form.Group className="mb-3">
                  <Form.Label>Media Surat</Form.Label>
                  <Select
                    options={mediaOptions}
                    value={
                      mediaOptions.find((o) => o.value === form.media_surat_id) ||
                      null
                    }
                    onChange={(opt) =>
                      setForm((p) => ({
                        ...p,
                        media_surat_id: opt?.value ?? null,
                      }))
                    }
                    placeholder="Pilih media surat..."
                  />
                </Form.Group>
              </div>

              <div className="col-md-4">
                <Form.Group className="mb-3">
                  <Form.Label>Sifat Surat</Form.Label>
                  <Select
                    options={sifatOptions}
                    value={
                      sifatOptions.find((o) => o.value === form.sifat_surat_id) ||
                      null
                    }
                    onChange={(opt) =>
                      setForm((p) => ({
                        ...p,
                        sifat_surat_id: opt?.value ?? null,
                      }))
                    }
                    placeholder="Pilih sifat surat..."
                  />
                </Form.Group>
              </div>
            </div>

            <div className="row">
              <div className="col-md-6">
                <Form.Group className="mb-3">
                  <Form.Label>Unit Tujuan</Form.Label>
                  <Select
                    options={unitOptions}
                    value={
                      unitOptions.find((o) => o.value === form.unit_tujuan_id) ||
                      null
                    }
                    onChange={(opt) =>
                      setForm((p) => ({
                        ...p,
                        unit_tujuan_id: opt?.value ?? null,
                      }))
                    }
                    placeholder="Pilih unit tujuan..."
                  />
                </Form.Group>
              </div>

              <div className="col-md-6">
                <Form.Group className="mb-3">
                  <Form.Label>Status</Form.Label>
                  <Form.Select
                    value={form.status_surat_id ?? 1}
                    onChange={(e) =>
                      setForm((p) => ({
                        ...p,
                        status_surat_id: Number(e.target.value),
                      }))
                    }
                  >
                    <option value={1}>Aktif</option>
                    <option value={5}>Dihapus</option>
                  </Form.Select>
                </Form.Group>
              </div>
            </div>

            <Form.Group className="mb-3">
              <Form.Label>Klasifikasi Surat</Form.Label>
              <KlasifikasiDropdown
                token={token || ""}
                show={show}
                defaultCode={editData?.classification_code || null}
                onChange={(id: number | null) =>
                  setForm((p) => ({ ...p, klasifikasi_id: id }))
                }
              />
            </Form.Group>

            <h6 className="text-muted mb-3">Lampiran Surat (Opsional)</h6>

            <Form.Group className="mb-3">
              <Form.Label>Catatan Lampiran</Form.Label>
              <Form.Control
                type="text"
                placeholder="Misal: 2 lembar / 1 berkas"
                name="lampiran"
                value={form.lampiran ?? ""}
                onChange={handleChange}
              />
            </Form.Group>

            <Form.Group className="mb-3">
              {oldFile && (
                <div className="mb-2 text-muted">
                  File saat ini: <strong>{oldFile}</strong>
                </div>
              )}

              <Form.Label>Upload Lampiran Baru</Form.Label>
              <Form.Control
                type="file"
                accept=".pdf,.jpg,.jpeg,.png"
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                  const file = e.currentTarget.files?.[0] ?? null;
                  setForm((p) => ({ ...p, file_surat: file }));
                }}
              />

              {oldFile && token && (
                <div className="mt-3 d-flex gap-2">
                  <a
                    href={`http://localhost:5000/api/surat-masuk/download/${encodeURIComponent(
                      oldFile
                    )}?token=${encodeURIComponent(token)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-sm btn-secondary"
                  >
                    Download
                  </a>

                  <a
                    href={`http://localhost:5000/api/surat-masuk/preview/${encodeURIComponent(
                      oldFile
                    )}?token=${encodeURIComponent(token)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-sm btn-info"
                  >
                    Preview
                  </a>
                </div>
              )}
            </Form.Group>
          </Form>
        )}
      </Modal.Body>

      <Modal.Footer>
        <Button variant="secondary" onClick={handleClose} disabled={submitting}>
          Batal
        </Button>
        <Button variant="primary" onClick={handleSave} disabled={submitting}>
          {submitting ? (
            <>
              <Spinner
                as="span"
                animation="border"
                size="sm"
                className="me-2"
              />
              Menyimpan...
            </>
          ) : (
            "Simpan"
          )}
        </Button>
      </Modal.Footer>
    </Modal>
  );
}
