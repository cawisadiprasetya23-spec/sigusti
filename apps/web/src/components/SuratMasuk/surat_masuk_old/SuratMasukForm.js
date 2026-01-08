// apps/web/src/components/SuratMasuk/SuratMasukForm.js
"use client";

import { useEffect, useMemo, useState } from "react";
import { useSession } from "next-auth/react";
import Select from "react-select";
import { Form, Button, Modal, Spinner } from "react-bootstrap";
import KlasifikasiDropdown from "./KlasifikasiDropdown";

export default function SuratMasukForm({ show, onClose, onSubmit, defaultValue }) {
  const { data: session } = useSession();
  const token = session?.backendToken;

  const [masters, setMasters] = useState({ jenis: [], media: [], sifat: [], units: [] });
  const [loadingMasters, setLoadingMasters] = useState(true);

  const [oldFile, setOldFile] = useState(null);

  const [form, setForm] = useState({
    nomor_agenda: "",
    tanggal_terima: "",
    tanggal_surat: "",
    nomor_surat: "",
    asal_surat: "",
    perihal: "",
    jenis_surat_id: null,
    media_surat_id: null,
    sifat_surat_id: null,
    klasifikasi_id: null,
    unit_tujuan_id: null,
    status_surat_id: 1,
    lampiran: "",
    file_surat: null,
  });

  const toIntOrNull = (v) => {
    if (v === "" || v === undefined || v === null) return null;
    const n = Number(v);
    return Number.isFinite(n) ? n : null;
  };

  useEffect(() => {
    if (!token || !show) return;

    let cancelled = false;

    const load = async () => {
      setLoadingMasters(true);
      try {
        const endpoints = [
          ["jenis", "jenis-surat"],
          ["media", "media-surat"],
          ["sifat", "sifat-surat"],
          ["units", "units"],
        ];

        const result = {};

        for (const [key, endpoint] of endpoints) {
          const res = await fetch(`http://localhost:5000/api/${endpoint}`, {
            headers: { Authorization: `Bearer ${token}` },
          });
          const json = await res.json();
          result[key] = json.data || [];
        }

        if (!cancelled) setMasters(result);
      } catch (err) {
        console.error("LOAD MASTER ERROR:", err);
      } finally {
        if (!cancelled) setLoadingMasters(false);
      }
    };

    load();

    return () => {
      cancelled = true;
    };
  }, [token, show]);

  useEffect(() => {
    if (!show || defaultValue || !token) return;

    let cancelled = false;

    const resetAndFetchAgenda = async () => {
      try {
        const res = await fetch("http://localhost:5000/api/surat-masuk/next-agenda/now", {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (!res.ok) {
          const text = await res.text();
          throw new Error(`next-agenda failed ${res.status}: ${text}`);
        }

        const json = await res.json();
        const nomor_agenda = json.success ? json.nomor_agenda : "";

        if (cancelled) return;

        setForm({
          nomor_agenda,
          tanggal_terima: "",
          tanggal_surat: "",
          nomor_surat: "",
          asal_surat: "",
          perihal: "",
          jenis_surat_id: null,
          media_surat_id: null,
          sifat_surat_id: null,
          klasifikasi_id: null,
          unit_tujuan_id: null,
          status_surat_id: 1,
          lampiran: "",
          file_surat: null,
        });

        setOldFile(null);
      } catch (err) {
        console.error("Gagal mengambil nomor agenda:", err);
      }
    };

    resetAndFetchAgenda();

    return () => {
      cancelled = true;
    };
  }, [show, token, defaultValue]);

  useEffect(() => {
    if (!show || !defaultValue) return;

    setForm({
      nomor_agenda: defaultValue.nomor_agenda ?? "",
      tanggal_terima: defaultValue.tanggal_terima?.slice?.(0, 10) ?? "",
      tanggal_surat: defaultValue.tanggal_surat?.slice?.(0, 10) ?? "",
      nomor_surat: defaultValue.nomor_surat ?? "",
      asal_surat: defaultValue.asal_surat ?? "",
      perihal: defaultValue.perihal ?? "",
      jenis_surat_id: toIntOrNull(defaultValue.jenis_surat_id),
      media_surat_id: toIntOrNull(defaultValue.media_surat_id),
      sifat_surat_id: toIntOrNull(defaultValue.sifat_surat_id),
      klasifikasi_id: toIntOrNull(defaultValue.klasifikasi_id),
      unit_tujuan_id: toIntOrNull(defaultValue.unit_tujuan_id),
      status_surat_id: toIntOrNull(defaultValue.status_surat_id) ?? 1,
      lampiran: defaultValue.lampiran ?? "",
      file_surat: null,
    });

    setOldFile(defaultValue.file_surat ?? null);
  }, [show, defaultValue]);

  const jenisOptions = useMemo(
    () => masters.jenis.map((j) => ({ value: j.id, label: j.name })),
    [masters.jenis]
  );
  const mediaOptions = useMemo(
    () => masters.media.map((m) => ({ value: m.id, label: m.name })),
    [masters.media]
  );
  const sifatOptions = useMemo(
    () => masters.sifat.map((s) => ({ value: s.id, label: s.name })),
    [masters.sifat]
  );
  const unitOptions = useMemo(
    () => masters.units.map((u) => ({ value: u.id, label: u.name })),
    [masters.units]
  );

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!form.klasifikasi_id) {
      alert("Klasifikasi belum dipilih");
      return;
    }

    const payload = {
      nomor_agenda: form.nomor_agenda || null,
      tanggal_terima: form.tanggal_terima || null,
      tanggal_surat: form.tanggal_surat || null,
      nomor_surat: form.nomor_surat || null,
      asal_surat: form.asal_surat || null,
      perihal: form.perihal || null,
      jenis_surat_id: toIntOrNull(form.jenis_surat_id),
      media_surat_id: toIntOrNull(form.media_surat_id),
      sifat_surat_id: toIntOrNull(form.sifat_surat_id),
      klasifikasi_id: toIntOrNull(form.klasifikasi_id),
      unit_tujuan_id: toIntOrNull(form.unit_tujuan_id),
      status_surat_id: toIntOrNull(form.status_surat_id) ?? 1,
      lampiran: form.lampiran ?? "",
      file_surat: form.file_surat instanceof File ? form.file_surat : null,
    };

    onSubmit(payload);
  };

  // ===========================
  // RETURN UI
  // ===========================
  return (
    <Modal show={show} onHide={onClose} centered size="lg">
      <Form onSubmit={handleSubmit}>
        <Modal.Header closeButton>
          <Modal.Title>{defaultValue ? "Ubah Surat Masuk" : "Tambah Surat Masuk"}</Modal.Title>
        </Modal.Header>

        <Modal.Body>
          {loadingMasters ? (
            <div className="text-center py-5">
              <Spinner animation="border" />
              <div className="mt-3 text-muted">Memuat data...</div>
            </div>
          ) : (
            <>
              <h6 className="text-muted mb-3">Informasi Surat</h6>

              <div className="row">
                <div className="col-md-6">
                  <Form.Group className="mb-3">
                    <Form.Label>Nomor Agenda</Form.Label>
                    <Form.Control type="text" value={form.nomor_agenda} readOnly />
                  </Form.Group>
                </div>

                <div className="col-md-6">
                  <Form.Group className="mb-3">
                    <Form.Label>Nomor Surat</Form.Label>
                    <Form.Control
                      type="text"
                      required
                      value={form.nomor_surat}
                      onChange={(e) => setForm((p) => ({ ...p, nomor_surat: e.target.value }))}
                    />
                  </Form.Group>
                </div>
              </div>

              <div className="row">
                <div className="col-md-6">
                  <Form.Group className="mb-3">
                    <Form.Label>Tanggal Terima</Form.Label>
                    <Form.Control
                      type="date"
                      required
                      value={form.tanggal_terima}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, tanggal_terima: e.target.value }))
                      }
                    />
                  </Form.Group>
                </div>

                <div className="col-md-6">
                  <Form.Group className="mb-3">
                    <Form.Label>Tanggal Surat</Form.Label>
                    <Form.Control
                      type="date"
                      required
                      value={form.tanggal_surat}
                      onChange={(e) => setForm((p) => ({ ...p, tanggal_surat: e.target.value }))}
                    />
                  </Form.Group>
                </div>
              </div>

              <Form.Group className="mb-3">
                <Form.Label>Asal Surat</Form.Label>
                <Form.Control
                  type="text"
                  required
                  value={form.asal_surat}
                  onChange={(e) => setForm((p) => ({ ...p, asal_surat: e.target.value }))}
                />
              </Form.Group>

              <Form.Group className="mb-4">
                <Form.Label>Perihal</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={3}
                  required
                  value={form.perihal}
                  onChange={(e) => setForm((p) => ({ ...p, perihal: e.target.value }))}
                />
              </Form.Group>

              <h6 className="text-muted mb-3">Metadata Surat</h6>

              <div className="row">
                <div className="col-md-4">
                  <Form.Group className="mb-3">
                    <Form.Label>Jenis Surat</Form.Label>
                    <Select
                      options={jenisOptions}
                      value={jenisOptions.find((o) => o.value === form.jenis_surat_id) || null}
                      onChange={(opt) =>
                        setForm((p) => ({ ...p, jenis_surat_id: opt?.value ?? null }))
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
                      value={mediaOptions.find((o) => o.value === form.media_surat_id) || null}
                      onChange={(opt) =>
                        setForm((p) => ({ ...p, media_surat_id: opt?.value ?? null }))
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
                      value={sifatOptions.find((o) => o.value === form.sifat_surat_id) || null}
                      onChange={(opt) =>
                        setForm((p) => ({ ...p, sifat_surat_id: opt?.value ?? null }))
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
                      value={unitOptions.find((o) => o.value === form.unit_tujuan_id) || null}
                      onChange={(opt) =>
                        setForm((p) => ({ ...p, unit_tujuan_id: opt?.value ?? null }))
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
                        setForm((p) => ({ ...p, status_surat_id: Number(e.target.value) }))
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
                  token={token}
                  show={show}
                  defaultCode={defaultValue?.classification_code || null}
                  onChange={(id) => setForm((p) => ({ ...p, klasifikasi_id: id }))}
                />
              </Form.Group>

              <h6 className="text-muted mb-3">Lampiran Surat (Opsional)</h6>

              <Form.Group className="mb-3">
                <Form.Label>Catatan Lampiran</Form.Label>
                <Form.Control
                  type="text"
                  placeholder="Misal: 2 lembar / 1 berkas"
                  value={form.lampiran ?? ""}
                  onChange={(e) => setForm((p) => ({ ...p, lampiran: e.target.value }))}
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
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      file_surat: e.target.files?.[0] ?? null,
                    }))
                  }
                />

                // ... di dalam component, saat render tombol preview/download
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
            </>
          )}
        </Modal.Body>

        <Modal.Footer>
          <Button variant="secondary" onClick={onClose}>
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