"use client";

import { useEffect, useMemo, useState } from "react";
import { useSession } from "next-auth/react";
import Select from "react-select";
import { Form, Button, Modal, Spinner } from "react-bootstrap";

export default function DisposisiForm({ show, onClose, onSubmit, defaultValue }) {
  const { data: session } = useSession();
  const token = session?.backendToken;

  const [loadingMasters, setLoadingMasters] = useState(true);
  const [masters, setMasters] = useState({ surat: [], units: [] });

  const [form, setForm] = useState({
    surat_masuk_id: null,
    kepada_unit_id: null,
    instruksi: "",
    catatan: "",
    due_date: "",
    status: "sent",
  });

  const toIntOrNull = (v) => {
    if (v === "" || v === null || v === undefined) return null;
    const n = Number(v);
    return Number.isFinite(n) ? n : null;
  };

  // Load masters when modal opened
  useEffect(() => {
    if (!show || !token) return;

    let cancelled = false;

    const load = async () => {
      setLoadingMasters(true);
      try {
        // surat masuk list (ambil yang dibutuhkan)
        const [suratRes, unitRes] = await Promise.all([
          fetch("http://localhost:5000/api/surat-masuk", {
            headers: { Authorization: `Bearer ${token}` },
          }),
          fetch("http://localhost:5000/api/units", {
            headers: { Authorization: `Bearer ${token}` },
          }),
        ]);

        const suratJson = await suratRes.json();
        const unitJson = await unitRes.json();

        if (cancelled) return;

        setMasters({
          surat: suratJson.data || [],
          units: unitJson.data || [],
        });
      } catch (err) {
        console.error("LOAD DISPOSISI MASTERS ERROR:", err);
      } finally {
        if (!cancelled) setLoadingMasters(false);
      }
    };

    load();

    return () => {
      cancelled = true;
    };
  }, [show, token]);

  // Populate mode edit
  useEffect(() => {
    if (!show) return;

    if (defaultValue) {
      setForm({
        surat_masuk_id: toIntOrNull(defaultValue.surat_masuk_id),
        kepada_unit_id: toIntOrNull(defaultValue.kepada_unit_id),
        instruksi: defaultValue.instruksi ?? "",
        catatan: defaultValue.catatan ?? "",
        due_date: defaultValue.due_date ?? "",
        status: defaultValue.status ?? "sent",
      });
    } else {
      setForm({
        surat_masuk_id: null,
        kepada_unit_id: null,
        instruksi: "",
        catatan: "",
        due_date: "",
        status: "sent",
      });
    }
  }, [show, defaultValue]);

  const suratOptions = useMemo(
    () =>
      masters.surat.map((s) => ({
        value: s.id,
        label: `${s.nomor_surat} — ${s.perihal}`,
      })),
    [masters.surat]
  );

  const unitOptions = useMemo(
    () => masters.units.map((u) => ({ value: u.id, label: u.name })),
    [masters.units]
  );

  const statusOptions = [
    { value: "sent", label: "sent" },
    { value: "received", label: "received" },
    { value: "in_progress", label: "in_progress" },
    { value: "done", label: "done" },
    { value: "cancelled", label: "cancelled" },
  ];

  const submit = (e) => {
    e.preventDefault();

    if (!form.surat_masuk_id) return alert("Surat masuk wajib dipilih");
    if (!form.kepada_unit_id) return alert("Unit tujuan wajib dipilih");

    onSubmit({
      surat_masuk_id: toIntOrNull(form.surat_masuk_id),
      kepada_unit_id: toIntOrNull(form.kepada_unit_id),
      instruksi: form.instruksi?.trim() || null,
      catatan: form.catatan?.trim() || null,
      due_date: form.due_date || null,
      status: form.status || "sent",
    });
  };

  return (
    <Modal show={show} onHide={onClose} centered size="lg">
      <Form onSubmit={submit}>
        <Modal.Header closeButton>
          <Modal.Title>{defaultValue ? "Ubah Disposisi" : "Tambah Disposisi"}</Modal.Title>
        </Modal.Header>

        <Modal.Body>
          {loadingMasters ? (
            <div className="text-center py-5">
              <Spinner animation="border" />
              <div className="mt-3 text-muted">Memuat data...</div>
            </div>
          ) : (
            <>
              <Form.Group className="mb-3">
                <Form.Label>Surat Masuk</Form.Label>
                <Select
                  options={suratOptions}
                  value={suratOptions.find((o) => o.value === form.surat_masuk_id) || null}
                  onChange={(opt) => setForm((p) => ({ ...p, surat_masuk_id: opt?.value ?? null }))}
                  placeholder="Pilih surat masuk..."
                  isDisabled={!!defaultValue} // biasanya surat_masuk_id tidak diubah saat edit
                />
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>Kepada Unit</Form.Label>
                <Select
                  options={unitOptions}
                  value={unitOptions.find((o) => o.value === form.kepada_unit_id) || null}
                  onChange={(opt) => setForm((p) => ({ ...p, kepada_unit_id: opt?.value ?? null }))}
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
                  placeholder="Contoh: Mohon ditindaklanjuti / Mohon telaah..."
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

              <div className="row">
                <div className="col-md-6">
                  <Form.Group className="mb-3">
                    <Form.Label>Due Date</Form.Label>
                    <Form.Control
                      type="date"
                      value={form.due_date || ""}
                      onChange={(e) => setForm((p) => ({ ...p, due_date: e.target.value }))}
                    />
                  </Form.Group>
                </div>

                <div className="col-md-6">
                  <Form.Group className="mb-3">
                    <Form.Label>Status</Form.Label>
                    <Select
                      options={statusOptions}
                      value={statusOptions.find((o) => o.value === form.status) || statusOptions[0]}
                      onChange={(opt) => setForm((p) => ({ ...p, status: opt?.value ?? "sent" }))}
                    />
                  </Form.Group>
                </div>
              </div>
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