"use client";

import { useEffect, useMemo, useState } from "react";
import { Modal, Button, Form } from "react-bootstrap";

function todayYmd() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${dd}`;
}

export default function DisposisiTindakLanjutModal({ show, onClose, token, disposisi }) {
  const apiBase = "http://localhost:5000";

  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState({ type: "", text: "" });

  const [form, setForm] = useState({
    uraian: "",
    hasil: "",
    tanggal_selesai: todayYmd(),
    lampiran: "",
  });

  const [selectedFile, setSelectedFile] = useState(null);

  const lampiranUrl = useMemo(() => {
    if (!form.lampiran) return "";
    return `${apiBase}/uploads/tindak-lanjut/${form.lampiran}`;
  }, [form.lampiran]);

  const loadTl = async () => {
    if (!token || !disposisi?.id) return;
    setLoading(true);
    try {
      const res = await fetch(`${apiBase}/api/disposisi/${disposisi.id}/tindak-lanjut`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.message || "Gagal memuat tindak lanjut");

      const tl = json.data?.tindak_lanjut;
      if (tl) {
        setForm({
          uraian: tl.uraian || "",
          hasil: tl.hasil || "",
          tanggal_selesai: tl.tanggal_selesai || todayYmd(),
          lampiran: tl.lampiran || "",
        });
      } else {
        setForm({ uraian: "", hasil: "", tanggal_selesai: todayYmd(), lampiran: "" });
      }

      setSelectedFile(null);
      setNotice({ type: "", text: "" });
    } catch (err) {
      console.error(err);
      setNotice({ type: "danger", text: err.message || "Gagal memuat tindak lanjut" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!show) return;
    loadTl();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [show, disposisi?.id, token]);

  const saveTl = async (e) => {
    e.preventDefault();
    if (!token || !disposisi?.id) return;

    setLoading(true);
    try {
      const res = await fetch(`${apiBase}/api/disposisi/${disposisi.id}/tindak-lanjut`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          uraian: form.uraian,
          hasil: form.hasil,
          tanggal_selesai: form.tanggal_selesai,
          lampiran: form.lampiran || null,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.message || "Gagal menyimpan tindak lanjut");
      setNotice({ type: "success", text: json.message || "Tindak lanjut tersimpan" });
    } catch (err) {
      console.error(err);
      setNotice({ type: "danger", text: err.message || "Gagal menyimpan tindak lanjut" });
    } finally {
      setLoading(false);
    }
  };

  const uploadLampiran = async () => {
    if (!token || !disposisi?.id) return;
    if (!selectedFile) {
      setNotice({ type: "warning", text: "Pilih file dulu (PDF/JPG/PNG)" });
      return;
    }

    setLoading(true);
    try {
      const fd = new FormData();
      fd.append("file", selectedFile);

      const res = await fetch(`${apiBase}/api/disposisi/${disposisi.id}/tindak-lanjut/lampiran`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: fd,
      });

      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.message || "Gagal upload lampiran");

      setNotice({ type: "success", text: json.message || "Lampiran berhasil diupload" });

      // update lampiran di form agar link tampil
      const filename = json.data?.lampiran;
      if (filename) setForm((p) => ({ ...p, lampiran: filename }));

      setSelectedFile(null);
    } catch (err) {
      console.error(err);
      setNotice({ type: "danger", text: err.message || "Gagal upload lampiran" });
    } finally {
      setLoading(false);
    }
  };

  const remove = async () => {
    if (!token || !disposisi?.id) return;
    if (!confirm("Hapus tindak lanjut untuk disposisi ini?")) return;

    setLoading(true);
    try {
      const res = await fetch(`${apiBase}/api/disposisi/${disposisi.id}/tindak-lanjut`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.message || "Gagal menghapus tindak lanjut");

      setNotice({ type: "success", text: json.message || "Tindak lanjut dihapus" });
      setForm({ uraian: "", hasil: "", tanggal_selesai: todayYmd(), lampiran: "" });
      setSelectedFile(null);
    } catch (err) {
      console.error(err);
      setNotice({ type: "danger", text: err.message || "Gagal menghapus tindak lanjut" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal show={show} onHide={onClose} centered size="lg">
      <Form onSubmit={saveTl}>
        <Modal.Header closeButton>
          <Modal.Title>Tindak Lanjut Disposisi</Modal.Title>
        </Modal.Header>

        <Modal.Body>
          {notice.text && <div className={`alert alert-${notice.type}`}>{notice.text}</div>}

          <div className="text-muted small mb-3">
            Disposisi #{disposisi?.id} • Kepada: {disposisi?.kepada_unit_name || disposisi?.kepada_unit_id || "-"}
          </div>

          <Form.Group className="mb-3">
            <Form.Label>Uraian Tindak Lanjut (wajib)</Form.Label>
            <Form.Control
              as="textarea"
              rows={4}
              value={form.uraian}
              onChange={(e) => setForm((p) => ({ ...p, uraian: e.target.value }))}
              disabled={loading}
              required
            />
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Hasil</Form.Label>
            <Form.Control
              as="textarea"
              rows={3}
              value={form.hasil}
              onChange={(e) => setForm((p) => ({ ...p, hasil: e.target.value }))}
              disabled={loading}
            />
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Tanggal Selesai</Form.Label>
            <Form.Control
              type="date"
              value={form.tanggal_selesai}
              onChange={(e) => setForm((p) => ({ ...p, tanggal_selesai: e.target.value }))}
              disabled={loading}
              required
            />
          </Form.Group>

          <hr />

          <div className="mb-2 fw-semibold">Lampiran Bukti (PDF/JPG/PNG)</div>

          {form.lampiran ? (
            <div className="mb-3">
              <div className="text-muted small">Tersimpan:</div>
              <a href={lampiranUrl} target="_blank" rel="noreferrer">
                {form.lampiran}
              </a>
            </div>
          ) : (
            <div className="text-muted small mb-3">Belum ada lampiran.</div>
          )}

          <Form.Group className="mb-2">
            <Form.Control
              type="file"
              accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
              onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
              disabled={loading}
            />
            <div className="text-muted small mt-1">Maks 10MB.</div>
          </Form.Group>

          <Button variant="outline-primary" type="button" onClick={uploadLampiran} disabled={loading}>
            Upload Lampiran
          </Button>
        </Modal.Body>

        <Modal.Footer>
          <Button variant="outline-danger" onClick={remove} disabled={loading}>
            Hapus
          </Button>
          <Button variant="secondary" onClick={onClose} disabled={loading}>
            Tutup
          </Button>
          <Button type="submit" variant="primary" disabled={loading}>
            Simpan Tindak Lanjut
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
}