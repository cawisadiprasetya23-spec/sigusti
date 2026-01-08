"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useSession } from "next-auth/react";
import { Card, Table, Badge, Button, Modal, Form } from "react-bootstrap";
import Link from "next/link";
import DisposisiTindakLanjutModal from "@/components/SuratMasukMonitoring/DisposisiTindakLanjutModal";

function formatDateDMY(input) {
  if (!input) return "-";
  const d = new Date(input);
  if (Number.isNaN(d.getTime())) return "-";
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const yyyy = d.getFullYear();
  return `${dd}-${mm}-${yyyy}`;
}

function statusBadge(status) {
  const s = (status || "sent").toLowerCase();
  if (s === "done") return <Badge bg="success">done</Badge>;
  if (s === "in_progress") return <Badge bg="primary">in_progress</Badge>;
  if (s === "received") return <Badge bg="info">received</Badge>;
  if (s === "returned") return <Badge bg="warning" text="dark">returned</Badge>;
  if (s === "cancelled") return <Badge bg="secondary">cancelled</Badge>;
  return <Badge bg="light" text="dark">sent</Badge>;
}

function Breadcrumbs({ suratMasukId }) {
  return (
    <nav aria-label="breadcrumb" className="mb-3">
      <ol className="breadcrumb mb-0">
        <li className="breadcrumb-item">
          <Link href="/dashboard" className="text-decoration-none">
            Dashboard
          </Link>
        </li>
        <li className="breadcrumb-item">
          <Link href="/dashboard/surat-masuk/disposisi-queue" className="text-decoration-none">
            Disposisi Surat Masuk
          </Link>
        </li>
        <li className="breadcrumb-item active" aria-current="page">
          Monitoring Surat #{suratMasukId}
        </li>
      </ol>
    </nav>
  );
}

export default function SuratMasukMonitoring({ suratMasukId }) {
  const { data: session } = useSession();
  const token = session?.backendToken;

  const role = useMemo(() => {
    const r = session?.user?.role || session?.user?.role_name || "";
    return String(r).toLowerCase();
  }, [session]);

  const isKepalaBadan = role.includes("kepala") && role.includes("badan");

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState({ type: "", text: "" });

  // modal status (dipakai unit, kepala badan monitoring saja)
  const [showStatus, setShowStatus] = useState(false);
  const [selected, setSelected] = useState(null);
  const [statusForm, setStatusForm] = useState({ status: "received", catatan: "" });

  // modal tindak lanjut
  const [showTL, setShowTL] = useState(false);
  const [selectedTL, setSelectedTL] = useState(null);

  const fetchData = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      const res = await fetch(`http://localhost:5000/api/disposisi/monitoring/surat/${suratMasukId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.message || "Gagal memuat monitoring");
      setItems(json.data || []);
      setNotice({ type: "", text: "" });
    } catch (err) {
      console.error(err);
      setNotice({ type: "danger", text: err.message || "Gagal memuat monitoring" });
    } finally {
      setLoading(false);
    }
  }, [token, suratMasukId]);

  useEffect(() => {
    if (token) fetchData();
  }, [token, fetchData]);

  const openStatusModal = (d) => {
    setSelected(d);
    setStatusForm({ status: d.status || "received", catatan: "" });
    setShowStatus(true);
  };

  const submitStatus = async (e) => {
    e.preventDefault();
    if (!token || !selected?.id) return;

    try {
      const res = await fetch(`http://localhost:5000/api/disposisi/${selected.id}/status`, {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(statusForm),
      });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.message || "Gagal update status");

      setNotice({ type: "success", text: json.message || "Berhasil update status" });
      setShowStatus(false);
      setSelected(null);
      await fetchData();
    } catch (err) {
      console.error(err);
      setNotice({ type: "danger", text: err.message || "Gagal update status" });
    }
  };

  const openTLModal = (d) => {
    setSelectedTL(d);
    setShowTL(true);
  };

  return (
    <>
      <Breadcrumbs suratMasukId={suratMasukId} />

      <Card className="bg-white border-0 rounded-3 mb-4">
        <Card.Body>
          <div className="d-flex justify-content-between align-items-center mb-3">
            <div>
              <h4 className="mb-1">Monitoring Disposisi</h4>
              <div className="text-muted small">Surat #{suratMasukId}</div>
            </div>

            <div className="d-flex gap-2">
              <Link href="/dashboard/surat-masuk/disposisi-queue" className="btn btn-outline-secondary btn-sm">
                Kembali
              </Link>
              <Button variant="outline-secondary" size="sm" onClick={fetchData}>
                Refresh
              </Button>
              <Link
                href={`/dashboard/surat-masuk/${suratMasukId}/timeline`}
                className="btn btn-outline-primary btn-sm"
              >
                Timeline
              </Link>
              <Link
                href={`/dashboard/surat-masuk/${suratMasukId}/lampiran`}
                className="btn btn-outline-primary btn-sm"
              >
                Lampiran
              </Link>              
            </div>
          </div>

          {notice.text && <div className={`alert alert-${notice.type}`}>{notice.text}</div>}

          {isKepalaBadan && (
            <div className="alert alert-info">
              Model A: Kepala Badan hanya monitoring. Unit penerima mengisi tindak lanjut dan mengubah status sampai done.
            </div>
          )}

          <div className="table-responsive">
            <Table className="align-middle">
              <thead>
                <tr>
                  <th style={{ width: 110 }}>Tgl</th>
                  <th>Dari</th>
                  <th>Kepada</th>
                  <th style={{ width: 130 }}>Status</th>
                  <th style={{ width: 120 }}>Due Date</th>
                  <th>Instruksi</th>
                  <th>Catatan</th>
                  <th style={{ width: 220 }}>Aksi</th>
                </tr>
              </thead>

              <tbody>
                {items.map((d) => (
                  <tr key={d.id}>
                    <td className="text-muted small">{formatDateDMY(d.created_at)}</td>
                    <td>{d.dari_unit_name || d.dari_unit_id || "-"}</td>
                    <td>{d.kepada_unit_name || d.kepada_unit_id || "-"}</td>
                    <td>{statusBadge(d.status)}</td>
                    <td>{d.due_date ? formatDateDMY(d.due_date) : "-"}</td>
                    <td style={{ maxWidth: 260 }}>{d.instruksi || "-"}</td>
                    <td style={{ maxWidth: 260 }}>{d.catatan || "-"}</td>
                    <td>
                      <div className="d-flex gap-2 flex-wrap">
                        <Button size="sm" variant="outline-secondary" onClick={() => openTLModal(d)}>
                          Tindak Lanjut
                        </Button>

                        {!isKepalaBadan ? (
                          <Button size="sm" variant="outline-primary" onClick={() => openStatusModal(d)}>
                            Ubah Status
                          </Button>
                        ) : (
                          <span className="text-muted small">Monitoring</span>
                        )}
                      </div>
                      <div className="text-muted small mt-1">
                        Catatan: Status <b>done</b> mensyaratkan tindak lanjut sudah diisi.
                      </div>
                    </td>
                  </tr>
                ))}

                {!items.length && !loading && (
                  <tr>
                    <td colSpan={8} className="text-center text-muted py-4">
                      Tidak ada disposisi
                    </td>
                  </tr>
                )}

                {loading && (
                  <tr>
                    <td colSpan={8} className="text-center text-muted py-4">
                      Memuat...
                    </td>
                  </tr>
                )}
              </tbody>
            </Table>
          </div>
        </Card.Body>
      </Card>

      {/* Modal Ubah Status */}
      <Modal show={showStatus} onHide={() => setShowStatus(false)} centered>
        <Form onSubmit={submitStatus}>
          <Modal.Header closeButton>
            <Modal.Title>Ubah Status Disposisi</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <Form.Group className="mb-3">
              <Form.Label>Status</Form.Label>
              <Form.Select
                value={statusForm.status}
                onChange={(e) => setStatusForm((p) => ({ ...p, status: e.target.value }))}
              >
                <option value="sent">sent</option>
                <option value="received">received</option>
                <option value="in_progress">in_progress</option>
                <option value="done">done</option>
                <option value="returned">returned</option>
                <option value="cancelled">cancelled</option>
              </Form.Select>
            </Form.Group>

            <Form.Group>
              <Form.Label>Catatan (wajib untuk returned)</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                value={statusForm.catatan}
                onChange={(e) => setStatusForm((p) => ({ ...p, catatan: e.target.value }))}
              />
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowStatus(false)}>
              Batal
            </Button>
            <Button type="submit" variant="primary">
              Simpan
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>

      {/* Modal Tindak Lanjut */}
      <DisposisiTindakLanjutModal
        show={showTL}
        onClose={async () => {
          setShowTL(false);
          setSelectedTL(null);
          await fetchData();
        }}
        token={token}
        disposisi={selectedTL}
      />
    </>
  );
}