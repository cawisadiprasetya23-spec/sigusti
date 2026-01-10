"use client";

import React, { useEffect, useState } from "react";
import { Modal, Form, Button, Spinner, Alert } from "react-bootstrap";
import Select from "react-select";
import KlasifikasiDropdown from "./KlasifikasiDropdown";
import { useSuratMasukMasters } from "@/hooks/useSuratMasukMasters";
import { useSession } from "next-auth/react";

export interface SuratMasukEditData {
  id?: number;
  nomor_agenda?: string;
  tanggal_terima?: string | Date;
  tanggal_surat?: string | Date;
  nomor_surat?: string;
  asal_surat?: string;
  perihal?: string;
  jenis_surat_id?: number | null;
  media_surat_id?: number | null;
  sifat_surat_id?: number | null;
  unit_tujuan_id?: number | null;
  status_surat_id?: number | null;
  klasifikasi_id?: number | null;
  lampiran?: string | null;
  classification_code?: string | null;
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

type Props = {
  show: boolean;
  onClose: () => void;
  onSubmit: (data: SuratMasukFormState) => Promise<void> | void;
  editData?: SuratMasukEditData;
  oldFile?: string | null;
};

type FormErrors = Partial<Record<keyof SuratMasukFormState, string>>;

const buildInitialForm = (
  editData?: SuratMasukEditData | null
): SuratMasukFormState => {
  if (!editData) {
    return {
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
    };
  }

  const toDateString = (value?: string | Date) => {
    if (!value) return "";
    const s = String(value);
    return s.length >= 10 ? s.substring(0, 10) : s;
  };

  return {
    nomor_agenda: editData.nomor_agenda || "",
    tanggal_terima: toDateString(editData.tanggal_terima),
    tanggal_surat: toDateString(editData.tanggal_surat),
    nomor_surat: editData.nomor_surat || "",
    asal_surat: editData.asal_surat || "",
    perihal: editData.perihal || "",
    jenis_surat_id: editData.jenis_surat_id ?? null,
    media_surat_id: editData.media_surat_id ?? null,
    sifat_surat_id: editData.sifat_surat_id ?? null,
    unit_tujuan_id: editData.unit_tujuan_id ?? null,
    status_surat_id: editData.status_surat_id ?? 1,
    klasifikasi_id: editData.klasifikasi_id ?? null,
    lampiran: editData.lampiran ?? "",
    file_surat: null,
  };
};

export default function SuratMasukForm({
  show,
  onClose,
  onSubmit,
  editData,
  oldFile,
}: Props) {
  const {
    loadingMasters,
    errorMasters,
    jenisOptions,
    mediaOptions,
    sifatOptions,
    unitOptions,
  } = useSuratMasukMasters(show);

  const [form, setForm] = useState<SuratMasukFormState>(() =>
    buildInitialForm(editData)
  );
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [agendaLoading, setAgendaLoading] = useState(false);
  const [agendaError, setAgendaError] = useState<string | null>(null);

  const { data: session, status } = useSession();
  const BASE = process.env.NEXT_PUBLIC_API_BASE_URL;

  // ===============================
  // FETCH NOMOR AGENDA
  // ===============================

  const fetchNomorAgenda = async () => {
    if (!BASE || !session?.backendToken) return;

    setAgendaLoading(true);
    setAgendaError(null);

    try {
      const res = await fetch(`${BASE}/api/surat-masuk/next-agenda/now`, {
        headers: {
          Authorization: `Bearer ${session.backendToken}`,
        },
      });

      if (!res.ok) {
        throw new Error(`Status ${res.status}`);
      }

      const json = await res.json();
      const nomor = json?.nomor_agenda ?? "";

      setForm((prev) => ({ ...prev, nomor_agenda: nomor }));

      if (!nomor) {
        setAgendaError("Nomor agenda tidak tersedia dari server.");
      }
    } catch (err) {
      setForm((prev) => ({ ...prev, nomor_agenda: "" }));
      setAgendaError("Gagal mengambil nomor agenda otomatis.");
    } finally {
      setAgendaLoading(false);
    }
  };

  // Reset form saat modal dibuka
  useEffect(() => {
    if (!show) return;
    setForm(buildInitialForm(editData));
    setErrors({});
  }, [show, editData]);

  // Fetch agenda saat modal dibuka dan session siap
  useEffect(() => {
    if (!show || editData) return;
    if (status === "authenticated" && session?.backendToken) {
      fetchNomorAgenda();
    }
  }, [show, status, session?.backendToken]);

  // Fetch agenda saat session berubah menjadi authenticated
  useEffect(() => {
    if (!show || editData) return;
    if (status === "authenticated" && session?.backendToken) {
      fetchNomorAgenda();
    }
  }, [status]);

  // ===============================
  // FORM HANDLERS
  // ===============================

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (errors[name as keyof SuratMasukFormState]) {
      setErrors((prev) => {
        const updated = { ...prev };
        delete updated[name as keyof SuratMasukFormState];
        return updated;
      });
    }
  };

  const validateForm = (data: SuratMasukFormState): FormErrors => {
    const newErrors: FormErrors = {};

    if (!data.nomor_surat.trim())
      newErrors.nomor_surat = "Nomor surat wajib diisi.";
    if (!data.tanggal_terima)
      newErrors.tanggal_terima = "Tanggal terima wajib diisi.";
    if (!data.tanggal_surat)
      newErrors.tanggal_surat = "Tanggal surat wajib diisi.";
    if (!data.asal_surat.trim())
      newErrors.asal_surat = "Asal surat wajib diisi.";
    if (!data.perihal.trim())
      newErrors.perihal = "Perihal wajib diisi.";

    if (!data.jenis_surat_id)
      newErrors.jenis_surat_id = "Jenis surat wajib dipilih.";
    if (!data.media_surat_id)
      newErrors.media_surat_id = "Media surat wajib dipilih.";
    if (!data.sifat_surat_id)
      newErrors.sifat_surat_id = "Sifat surat wajib dipilih.";
    if (!data.unit_tujuan_id)
      newErrors.unit_tujuan_id = "Unit tujuan wajib dipilih.";
    if (!data.klasifikasi_id)
      newErrors.klasifikasi_id = "Klasifikasi surat wajib dipilih.";

    return newErrors;
  };

  const handleClose = () => {
    if (submitting) return;
    onClose();
  };

  const handleSave = async () => {
    const validationErrors = validateForm(form);

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit(form);
    } finally {
      setSubmitting(false);
    }
  };

  const hasValidationError = Object.keys(errors).length > 0;

  return (
    <Modal show={show} onHide={handleClose} centered size="lg">
      <Modal.Header closeButton>
        <Modal.Title>
          {editData ? "Ubah Surat Masuk" : "Tambah Surat Masuk"}
        </Modal.Title>
      </Modal.Header>

      <Modal.Body>
        {errorMasters && (
          <Alert variant="danger" className="mb-3">
            {errorMasters}
          </Alert>
        )}

        {hasValidationError && (
          <Alert variant="warning" className="mb-3">
            Beberapa isian belum lengkap. Silakan periksa kembali form Anda.
          </Alert>
        )}

        {agendaError && (
          <Alert variant="info" className="mb-3">
            {agendaError}
          </Alert>
        )}

        {loadingMasters ? (
          <div className="text-center py-5">
            <Spinner animation="border" />
            <div className="mt-3 text-muted">Memuat data master...</div>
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
                    readOnly
                    disabled={agendaLoading}
                    placeholder={
                      agendaLoading
                        ? "Mengambil nomor agenda..."
                        : "Nomor agenda akan diisi otomatis"
                    }
                  />
                  <div className="d-flex align-items-center mt-1">
                    {agendaLoading && (
                      <Spinner
                        animation="border"
                        size="sm"
                        className="me-2"
                      />
                    )}
                    <Form.Text className="text-muted">
                      Nomor agenda dibuat otomatis oleh sistem dan tidak dapat diubah.
                    </Form.Text>
                  </div>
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
                  {errors.nomor_surat && (
                    <Form.Control.Feedback type="invalid">
                      {errors.nomor_surat}
                    </Form.Control.Feedback>
                  )}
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
                  {errors.tanggal_terima && (
                    <Form.Control.Feedback type="invalid">
                      {errors.tanggal_terima}
                    </Form.Control.Feedback>
                  )}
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
                  {errors.tanggal_surat && (
                    <Form.Control.Feedback type="invalid">
                      {errors.tanggal_surat}
                    </Form.Control.Feedback>
                  )}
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
              {errors.asal_surat && (
                <Form.Control.Feedback type="invalid">
                  {errors.asal_surat}
                </Form.Control.Feedback>
              )}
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
              {errors.perihal && (
                <Form.Control.Feedback type="invalid">
                  {errors.perihal}
                </Form.Control.Feedback>
              )}
            </Form.Group>

            <h6 className="text-muted mb-3">Metadata Surat</h6>

            <div className="row">
              <div className="col-md-4">
                <Form.Group className="mb-3">
                  <Form.Label>Jenis Surat</Form.Label>
                  <Select
                    options={jenisOptions}
                    value={
                      jenisOptions.find(
                        (o) => o.value === form.jenis_surat_id
                      ) || null
                    }
                    onChange={(opt) => {
                      const value = (opt as any)?.value ?? null;
                      setForm((prev) => ({ ...prev, jenis_surat_id: value }));
                      if (errors.jenis_surat_id) {
                        setErrors((prev) => {
                          const updated = { ...prev };
                          delete updated.jenis_surat_id;
                          return updated;
                        });
                      }
                    }}
                    placeholder="Pilih jenis surat..."
                    className={errors.jenis_surat_id ? "is-invalid" : ""}
                  />
                  {errors.jenis_surat_id && (
                    <div className="invalid-feedback d-block">
                      {errors.jenis_surat_id}
                    </div>
                  )}
                </Form.Group>
              </div>

              <div className="col-md-4">
                <Form.Group className="mb-3">
                  <Form.Label>Media Surat</Form.Label>
                  <Select
                    options={mediaOptions}
                    value={
                      mediaOptions.find(
                        (o) => o.value === form.media_surat_id
                      ) || null
                    }
                    onChange={(opt) => {
                      const value = (opt as any)?.value ?? null;
                      setForm((prev) => ({ ...prev, media_surat_id: value }));
                      if (errors.media_surat_id) {
                        setErrors((prev) => {
                          const updated = { ...prev };
                          delete updated.media_surat_id;
                          return updated;
                        });
                      }
                    }}
                    placeholder="Pilih media surat..."
                    className={errors.media_surat_id ? "is-invalid" : ""}
                  />
                  {errors.media_surat_id && (
                    <div className="invalid-feedback d-block">
                      {errors.media_surat_id}
                    </div>
                  )}
                </Form.Group>
              </div>

              <div className="col-md-4">
                <Form.Group className="mb-3">
                  <Form.Label>Sifat Surat</Form.Label>
                  <Select
                    options={sifatOptions}
                    value={
                      sifatOptions.find(
                        (o) => o.value === form.sifat_surat_id
                      ) || null
                    }
                    onChange={(opt) => {
                      const value = (opt as any)?.value ?? null;
                      setForm((prev) => ({ ...prev, sifat_surat_id: value }));
                      if (errors.sifat_surat_id) {
                        setErrors((prev) => {
                          const updated = { ...prev };
                          delete updated.sifat_surat_id;
                          return updated;
                        });
                      }
                    }}
                    placeholder="Pilih sifat surat..."
                    className={errors.sifat_surat_id ? "is-invalid" : ""}
                  />
                  {errors.sifat_surat_id && (
                    <div className="invalid-feedback d-block">
                      {errors.sifat_surat_id}
                    </div>
                  )}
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
                      unitOptions.find(
                        (o) => o.value === form.unit_tujuan_id
                      ) || null
                    }
                    onChange={(opt) => {
                      const value = (opt as any)?.value ?? null;
                      setForm((prev) => ({
                        ...prev,
                        unit_tujuan_id: value,
                      }));
                      if (errors.unit_tujuan_id) {
                        setErrors((prev) => {
                          const updated = { ...prev };
                          delete updated.unit_tujuan_id;
                          return updated;
                        });
                      }
                    }}
                    placeholder="Pilih unit tujuan..."
                    className={errors.unit_tujuan_id ? "is-invalid" : ""}
                  />
                  {errors.unit_tujuan_id && (
                    <div className="invalid-feedback d-block">
                      {errors.unit_tujuan_id}
                    </div>
                  )}
                </Form.Group>
              </div>

              <div className="col-md-6">
                <Form.Group className="mb-3">
                  <Form.Label>Status</Form.Label>
                  <Form.Select
                    value={form.status_surat_id ?? 1}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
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
                show={show}
                defaultCode={editData?.classification_code || null}
                onChange={(id) => {
                  setForm((prev) => ({ ...prev, klasifikasi_id: id }));
                  if (errors.klasifikasi_id) {
                    setErrors((prev) => {
                      const updated = { ...prev };
                      delete updated.klasifikasi_id;
                      return updated;
                    });
                  }
                }}
              />
              {errors.klasifikasi_id && (
                <div className="invalid-feedback d-block">
                  {errors.klasifikasi_id}
                </div>
              )}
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
              <Form.Text className="text-muted">
                Contoh: &quot;2 lembar&quot; atau &quot;1 berkas&quot;.
              </Form.Text>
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
                  setForm((prev) => ({ ...prev, file_surat: file }));
                }}
              />
              {form.file_surat && (
                <div className="mt-1 text-muted">
                  File baru: <strong>{form.file_surat.name}</strong>
                </div>
              )}

              {oldFile && BASE && (
                <div className="mt-3 d-flex gap-2 flex-wrap">
                  <a
                    href={`${BASE}/api/surat-masuk/download/${encodeURIComponent(
                      oldFile
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-sm btn-secondary"
                  >
                    Download
                  </a>

                  <a
                    href={`${BASE}/api/surat-masuk/preview/${encodeURIComponent(
                      oldFile
                    )}`}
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
        <Button
          variant="secondary"
          onClick={handleClose}
          disabled={submitting}
        >
          Batal
        </Button>
        <Button
          variant="primary"
          onClick={handleSave}
          disabled={submitting || loadingMasters}
        >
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
