"use client";

import { useEffect, useMemo, useState } from "react";
import Select from "react-select";
import { Form, Button, Modal, Spinner } from "react-bootstrap";

export default function BuatDisposisiModal({ show, onClose, token, surat, onSubmit }) {
  const [loadingUnits, setLoadingUnits] = useState(true);
  const [units, setUnits] = useState([]);

  const [form, setForm] = useState({
    kepada_unit_id: null,
    instruksi: "",
    catatan: "",
    due_date: "",
  });

  // ====== Preview ======
  const [previewOpen, setPreviewOpen] = useState(true);

  // URL preview pakai token query (sesuai backend: /api/surat-masuk/preview/:filename?token=...)
  const previewUrl = useMemo(() => {
    if (!surat?.file_surat || !token) return null;
    return `http://localhost:5000/api/surat-masuk/preview/${encodeURIComponent(
      surat.file_surat
    )}?token=${encodeURIComponent(token)}`;
  }, [surat?.file_surat, token]);

  const downloadUrl = useMemo(() => {
    if (!surat?.file_surat || !token) return null;
    return `http://localhost:5000/api/surat-masuk/download/${encodeURIComponent(
      surat.file_surat
    )}?token=${encodeURIComponent(token)}`;
  }, [surat?.file_surat, token]);

  useEffect(() => {
    if (!show || !token) return;

    let cancelled = false;

    const loadUnits = async () => {
      setLoadingUnits(true);
      try {
        const res = await fetch("http://localhost:5000/api/units", {
          headers: { Authorization: `Bearer ${token}` },
        });
        const json = await res.json();
        if (!cancelled) setUnits(json.data || []);
      } catch (err) {
        console.error("LOAD UNITS ERROR:", err);
      } finally {
        if (!cancelled) setLoadingUnits(false);
      }
    };

    loadUnits();

    return () => {
      cancelled = true;
    };
  }, [show, token]);

  function plusDaysYmd(days) {
    const d = new Date();
    d.setDate(d.getDate() + days);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${dd}`;
  }

  useEffect(() => {
    if (!show) return;
    setForm({
      kepada_unit_id: null,
      instruksi: "",
      catatan: "",
      due_date: plusDaysYmd(3), // ✅ default +3 hari
    });
    setPreviewOpen(true);
  }, [show]);

  const unitOptions = useMemo(() => units.map((u) => ({ value: u.id, label: u.name })), [units]);

  const submit = (e) => {
    e.preventDefault();
    if (!surat?.id) return;
    if (!form.kepada_unit_id) return alert("Unit tujuan wajib dipilih");

    onSubmit({
      surat_masuk_id: surat.id,
      kepada_unit_id: form.kepada_unit_id,
      instruksi: form.instruksi?.trim() || null,
      catatan: form.catatan?.trim() || null,
      due_date: form.due_date || null,
      status: "sent",
    });
  };

  const isPdf = useMemo(() => {
    const f = surat?.file_surat || "";
    return f.toLowerCase().endsWith(".pdf");
  }, [surat?.file_surat]);

  const isImage = useMemo(() => {
    const f = surat?.file_surat || "";
    return [".jpg", ".jpeg", ".png", ".webp"].some((ext) => f.toLowerCase().endsWith(ext));
  }, [surat?.file_surat]);

  return (
    <Modal show={show} onHide={onClose} centered size="xl">
      <Form onSubmit={submit}>
        <Modal.Header closeButton>
          <Modal.Title>Buat Disposisi</Modal.Title>
        </Modal.Header>

        <Modal.Body>
          {!surat ? (
            <div className="text-muted">Tidak ada surat dipilih.</div>
          ) : (
            <div className="row g-3">
              {/* LEFT: Info + Form */}
              <div className="col-12 col-lg-5">
                <div className="mb-3">
                  <div className="fw-semibold">{surat.nomor_surat}</div>
                  <div className="text-muted small">{surat.perihal}</div>
                  <div className="text-muted small">
                    <span className="me-2">Agenda: {surat.nomor_agenda || "-"}</span>
                    <span className="me-2">Tgl Terima: {surat.tanggal_terima || "-"}</span>
                  </div>
                </div>

                {/* Link lampiran */}
                <div className="mb-3">
                  <div className="text-muted small mb-1">Lampiran</div>
                  {surat.file_surat ? (
                    <div className="d-flex gap-2 flex-wrap">
                      {downloadUrl && (
                        <a
                          href={downloadUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn btn-sm btn-outline-secondary"
                        >
                          Download
                        </a>
                      )}
                      {previewUrl && (
                        <a
                          href={previewUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn btn-sm btn-outline-info"
                        >
                          Buka Preview
                        </a>
                      )}
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-primary"
                        onClick={() => setPreviewOpen((v) => !v)}
                        disabled={!previewUrl}
                      >
                        {previewOpen ? "Sembunyikan Preview" : "Tampilkan Preview"}
                      </button>
                    </div>
                  ) : (
                    <div className="text-muted">Tidak ada file lampiran.</div>
                  )}
                </div>

                {loadingUnits ? (
                  <div className="text-center py-4">
                    <Spinner animation="border" />
                    <div className="mt-2 text-muted">Memuat unit...</div>
                  </div>
                ) : (
                  <>
                    <Form.Group className="mb-3">
                      <Form.Label>Kepada Unit</Form.Label>
                      <Select
                        options={unitOptions}
                        value={unitOptions.find((o) => o.value === form.kepada_unit_id) || null}
                        onChange={(opt) =>
                          setForm((p) => ({ ...p, kepada_unit_id: opt?.value ?? null }))
                        }
                        placeholder="Pilih unit tujuan..."
                      />
                    </Form.Group>

                    <Form.Group className="mb-3">
                      <Form.Label>Instruksi</Form.Label>
                      <Form.Control
                        as="textarea"
                        rows={2}
                        value={form.instruksi}
                        onChange={(e) => setForm((p) => ({ ...p, instruksi: e.target.value }))}
                        placeholder="Contoh: Mohon ditindaklanjuti..."
                      />
                    </Form.Group>

                    <Form.Group className="mb-3">
                      <Form.Label>Catatan</Form.Label>
                      <Form.Control
                        as="textarea"
                        rows={3}
                        value={form.catatan}
                        onChange={(e) => setForm((p) => ({ ...p, catatan: e.target.value }))}
                      />
                    </Form.Group>

                    <Form.Group className="mb-3">
                      <Form.Label>Due Date (Opsional)</Form.Label>
                      <Form.Control
                        type="date"
                        value={form.due_date}
                        onChange={(e) => setForm((p) => ({ ...p, due_date: e.target.value }))}
                      />
                    </Form.Group>
                  </>
                )}
              </div>

              {/* RIGHT: Preview */}
              <div className="col-12 col-lg-7">
                <div className="border rounded-3 p-3 bg-light">
                  <div className="d-flex justify-content-between align-items-center mb-2">
                    <div className="fw-semibold">Preview Lampiran</div>
                    <div className="text-muted small">
                      {surat.file_surat ? surat.file_surat : "Tidak ada lampiran"}
                    </div>
                  </div>

                  {!previewOpen ? (
                    <div className="text-muted">Preview disembunyikan.</div>
                  ) : !previewUrl ? (
                    <div className="text-muted">
                      Tidak ada preview (file lampiran kosong atau token tidak tersedia).
                    </div>
                  ) : isPdf ? (
                    <iframe
                      title="Preview PDF"
                      src={previewUrl}
                      style={{
                        width: "100%",
                        height: "70vh",
                        border: "1px solid rgba(0,0,0,0.1)",
                        borderRadius: 8,
                        background: "#fff",
                      }}
                    />
                  ) : isImage ? (
                    <div className="text-center">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={previewUrl}
                        alt="Preview Lampiran"
                        style={{
                          maxWidth: "100%",
                          maxHeight: "70vh",
                          borderRadius: 8,
                          background: "#fff",
                        }}
                      />
                    </div>
                  ) : (
                    <div className="text-muted">
                      Tipe file ini tidak didukung untuk preview inline. Silakan klik “Buka Preview”
                      atau “Download”.
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </Modal.Body>

        <Modal.Footer>
          <Button variant="secondary" onClick={onClose}>
            Batal
          </Button>
          <Button type="submit" variant="primary" disabled={!surat}>
            Simpan Disposisi
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
}