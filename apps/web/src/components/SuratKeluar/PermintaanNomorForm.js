//D:\surat-menyurat-monorepo\apps\web\src\components\SuratKeluar\PermintaanNomorForm.js
"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { Modal, Form, Button } from "react-bootstrap";
import Select from "react-select";
import KlasifikasiDropdown from "./KlasifikasiDropdown";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE || "http://localhost:5000";

export default function PermintaanNomorForm({ show, onClose, onSubmit, defaultValue }) {
  const { data: session } = useSession();
  const token = session?.backendToken;

  const isEdit = !!defaultValue?.id;

  const emptyForm = {
    perihal: "",
    tujuan: "",
    klasifikasi_id: null,
    jenis_surat_id: null,
    media_surat_id: null,
    sifat_surat_id: null,
    file_konsep_scan: null,
  };

  const [form, setForm] = useState(emptyForm);
  const [masters, setMasters] = useState({ jenis: [], media: [], sifat: [] });
  const [loadingMasters, setLoadingMasters] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMasters, setErrorMasters] = useState(null);

  useEffect(() => {
    if (!show) setForm(emptyForm);
  }, [show]);

  useEffect(() => {
    if (defaultValue && show) {
      setForm({
        perihal: defaultValue.perihal || "",
        tujuan: defaultValue.tujuan || "",
        klasifikasi_id: defaultValue.klasifikasi_id || null,
        jenis_surat_id: defaultValue.jenis_surat_id || null,
        media_surat_id: defaultValue.media_surat_id || null,
        sifat_surat_id: defaultValue.sifat_surat_id || null,
        file_konsep_scan: null,
      });
    }
  }, [defaultValue, show]);

  useEffect(() => {
    if (!show || !token) return;

    const loadMasters = async () => {
      setLoadingMasters(true);
      setErrorMasters(null);
      try {
        const res = await fetch(`${API_BASE}/api/surat-keluar/masters`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const json = await res.json();
        if (json.success) setMasters(json.data);
        else setErrorMasters(json.message || "Gagal load masters");
      } catch {
        setErrorMasters("Error fetching masters");
      } finally {
        setLoadingMasters(false);
      }
    };

    loadMasters();
  }, [show, token]);

  const handleChange = (name) => (e) =>
    setForm((f) => ({ ...f, [name]: e.target.value }));

  const handleFile = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const allowed = ["application/pdf", "image/jpeg", "image/png"];
    if (!allowed.includes(file.type)) {
      alert("Format file harus PDF/JPG/PNG");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert("Ukuran file maksimal 5MB");
      return;
    }

    setForm((f) => ({ ...f, file_konsep_scan: file }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.perihal || !form.tujuan || !form.klasifikasi_id) {
      alert("Perihal, tujuan, dan klasifikasi wajib diisi");
      return;
    }

    setSubmitting(true);

    const formData = new FormData();
    formData.append("perihal", form.perihal);
    formData.append("tujuan", form.tujuan);
    formData.append("klasifikasi_id", form.klasifikasi_id);
    formData.append("jenis_surat_id", form.jenis_surat_id ?? "");
    formData.append("media_surat_id", form.media_surat_id ?? "");
    formData.append("sifat_surat_id", form.sifat_surat_id ?? "");

    if (!isEdit) {
      formData.append("created_by_user_id", session?.user?.id);
      formData.append("created_by_unit_id", session?.user?.unit_id);
    }

    if (form.file_konsep_scan) {
      formData.append("file_konsep_scan", form.file_konsep_scan);
    }

    try {
      if (isEdit) {
        const res = await fetch(`${API_BASE}/api/surat-keluar/${defaultValue.id}`, {
          method: "PUT",
          headers: { Authorization: `Bearer ${token}` },
          body: formData,
        });
        const json = await res.json();
        if (!json.success) {
          alert(json.message || "Gagal update");
          return;
        }
      } else {
        const res = await fetch(`${API_BASE}/api/surat-keluar`, {
          method: "POST",
          headers: { Authorization: `Bearer ${token}` },
          body: formData,
        });
        const json = await res.json();
        if (!json.success) {
          alert(json.message || "Gagal simpan");
          return;
        }

        await fetch(`${API_BASE}/api/surat-keluar/${json.id}/submit-nomor-request`, {
          method: "POST",
          headers: { Authorization: `Bearer ${token}` },
        });
      }

      onSubmit();
    } catch {
      alert("Gagal simpan");
    } finally {
      setSubmitting(false);
    }
  };

  const jenisOptions = masters.jenis.map((j) => ({ value: j.id, label: j.name }));
  const mediaOptions = masters.media.map((m) => ({ value: m.id, label: m.name }));
  const sifatOptions = masters.sifat.map((s) => ({ value: s.id, label: s.name }));

  const previewUrl =
    isEdit && defaultValue?.file_konsep_scan
      ? `${API_BASE}/uploads/${defaultValue.file_konsep_scan}`
      : null;

  return (
    <Modal show={show} onHide={onClose} size="lg" centered>
      <Form onSubmit={handleSubmit}>
        <Modal.Header closeButton>
          <Modal.Title>
            {isEdit ? "Edit Permintaan Nomor Surat Keluar" : "Permintaan Nomor Surat Keluar"}
          </Modal.Title>
        </Modal.Header>

        <Modal.Body>
          {loadingMasters ? (
            <div className="text-center py-4">Memuat data...</div>
          ) : errorMasters ? (
            <div className="alert alert-danger">{errorMasters}</div>
          ) : (
            <>
              <Form.Group className="mb-3">
                <Form.Label>Perihal *</Form.Label>
                <Form.Control value={form.perihal} onChange={handleChange("perihal")} required />
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>Tujuan *</Form.Label>
                <Form.Control value={form.tujuan} onChange={handleChange("tujuan")} required />
              </Form.Group>

              <div className="row">
                <div className="col-md-4">
                  <Form.Group className="mb-3">
                    <Form.Label>Jenis Surat</Form.Label>
                    <Select
                      options={jenisOptions}
                      value={jenisOptions.find((o) => o.value === form.jenis_surat_id) || null}
                      onChange={(opt) => setForm((f) => ({ ...f, jenis_surat_id: opt?.value || null }))}
                    />
                  </Form.Group>
                </div>

                <div className="col-md-4">
                  <Form.Group className="mb-3">
                    <Form.Label>Media Surat</Form.Label>
                    <Select
                      options={mediaOptions}
                      value={mediaOptions.find((o) => o.value === form.media_surat_id) || null}
                      onChange={(opt) => setForm((f) => ({ ...f, media_surat_id: opt?.value || null }))}
                    />
                  </Form.Group>
                </div>

                <div className="col-md-4">
                  <Form.Group className="mb-3">
                    <Form.Label>Sifat Surat</Form.Label>
                    <Select
                      options={sifatOptions}
                      value={sifatOptions.find((o) => o.value === form.sifat_surat_id) || null}
                      onChange={(opt) => setForm((f) => ({ ...f, sifat_surat_id: opt?.value || null }))}
                    />
                  </Form.Group>
                </div>
              </div>

              <Form.Group className="mb-3">
                <Form.Label>Klasifikasi Surat *</Form.Label>
                <KlasifikasiDropdown
                  token={token}
                  show={show}
                  defaultId={form.klasifikasi_id}
                  onChange={(id) => setForm((f) => ({ ...f, klasifikasi_id: id }))}
                />
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>File Scan Konsep/Paraf Manual (PDF/JPG/PNG)</Form.Label>

                {previewUrl && (
                  <div className="mb-2">
                    <Button variant="info" size="sm" onClick={() => window.open(previewUrl, "_blank")}>
                      Preview File Lama
                    </Button>
                  </div>
                )}

                <Form.Control type="file" accept=".pdf,.jpg,.jpeg,.png" onChange={handleFile} />

                {isEdit && !form.file_konsep_scan && (
                  <small className="text-muted">Kosongkan jika tidak ingin mengubah file.</small>
                )}
              </Form.Group>
            </>
          )}
        </Modal.Body>

        <Modal.Footer>
          <Button variant="secondary" onClick={onClose} disabled={submitting}>
            Batal
          </Button>
          <Button variant="primary" type="submit" disabled={submitting}>
            {submitting ? "Menyimpan..." : isEdit ? "Simpan Perubahan" : "Simpan & Ajukan Nomor"}
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
}
