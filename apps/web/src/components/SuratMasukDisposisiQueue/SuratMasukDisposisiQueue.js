"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useSession } from "next-auth/react";
import { Card, Table, Badge } from "react-bootstrap";
import BuatDisposisiModal from "@/components/SuratMasukDisposisiQueue/BuatDisposisiModal";

const TABS = [
  { key: "not_disposed", label: "Belum Didisposisi" },
  { key: "in_disposition", label: "Dalam Disposisi" },
  { key: "completed", label: "Selesai Dilaksanakan" },
];

function formatDateDMY(input) {
  if (!input) return "-";
  const d = new Date(input);
  if (Number.isNaN(d.getTime())) return "-";
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const yyyy = d.getFullYear();
  return `${dd}-${mm}-${yyyy}`;
}

function safeStr(v) {
  if (v === null || v === undefined) return "";
  return String(v);
}

function Breadcrumbs() {
  return (
    <nav aria-label="breadcrumb" className="p-4 pb-0">
      <ol className="breadcrumb mb-0">
        <li className="breadcrumb-item">
          <a href="/dashboard" className="text-decoration-none">
            Dashboard
          </a>
        </li>
        <li className="breadcrumb-item active" aria-current="page">
          Disposisi Surat Masuk
        </li>
      </ol>
    </nav>
  );
}

export default function SuratMasukDisposisiQueue() {
  const { data: session } = useSession();
  const token = session?.backendToken;

  const [tab, setTab] = useState("not_disposed");
  const [search, setSearch] = useState("");

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState({ type: "", text: "" });

  const [showModal, setShowModal] = useState(false);
  const [selectedSurat, setSelectedSurat] = useState(null);

  const queueUrl = useMemo(() => {
    const base = "http://localhost:5000/api/surat-masuk/queue";
    return `${base}?state=${encodeURIComponent(tab)}&search=${encodeURIComponent(search)}`;
  }, [tab, search]);

  const fetchQueue = useCallback(async () => {
    if (!token) return;

    setLoading(true);
    try {
      const res = await fetch(queueUrl, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.message || "Gagal memuat queue");

      setItems(json.data || []);
      setNotice({ type: "", text: "" });
    } catch (err) {
      console.error("FETCH QUEUE ERROR:", err);
      setNotice({ type: "danger", text: err.message || "Gagal memuat queue" });
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, [token, queueUrl]);

  useEffect(() => {
    if (token) fetchQueue();
  }, [token, fetchQueue]);

  useEffect(() => {
    if (!token) return;
    if (tab !== "in_disposition") return;
    const id = setInterval(() => fetchQueue(), 20000);
    return () => clearInterval(id);
  }, [token, tab, fetchQueue]);

  const openDisposisi = useCallback(
    async (sm) => {
      if (!token || !sm?.id) return;
      if (tab !== "not_disposed") return;

      try {
        if (sm.file_surat) {
          setSelectedSurat(sm);
          setShowModal(true);
          return;
        }

        const res = await fetch(`http://localhost:5000/api/surat-masuk/${sm.id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        const json = await res.json();
        if (res.ok && json.success) {
          setSelectedSurat(json.data);
        } else {
          setSelectedSurat(sm);
          setNotice({
            type: "warning",
            text: json?.message || "Detail surat tidak bisa diambil, preview mungkin tidak tersedia.",
          });
        }
        setShowModal(true);
      } catch (err) {
        console.error("OPEN DISPOSISI ERROR:", err);
        setSelectedSurat(sm);
        setNotice({ type: "warning", text: "Gagal mengambil detail surat. Preview mungkin tidak tersedia." });
        setShowModal(true);
      }
    },
    [token, tab]
  );

  const submitDisposisi = useCallback(
    async (payload) => {
      if (!token) return;

      try {
        const res = await fetch("http://localhost:5000/api/disposisi", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        });

        const json = await res.json();
        if (!res.ok || !json.success) throw new Error(json.message || "Gagal membuat disposisi");

        setNotice({ type: "success", text: json.message || "Berhasil membuat disposisi" });
        setShowModal(false);
        setSelectedSurat(null);

        setTab("in_disposition");
      } catch (err) {
        console.error("CREATE DISPOSISI ERROR:", err);
        setNotice({ type: "danger", text: err.message || "Gagal membuat disposisi" });
      } finally {
        await fetchQueue();
      }
    },
    [token, fetchQueue]
  );

  const closeModal = () => {
    setShowModal(false);
    setSelectedSurat(null);
  };

  const renderProgress = (sm) => {
    const total = Number(sm.disposisi_count || 0);
    const open = Number(sm.disposisi_open_count || 0);

    return (
      <>
        <div className="d-flex gap-2 flex-wrap align-items-center">
          <Badge bg={open > 0 ? "info" : "success"}>
            {total} total / {open} aktif
          </Badge>

          {!!sm.returned_count && Number(sm.returned_count) > 0 && (
            <Badge bg="warning" text="dark">
              Returned: {sm.returned_count}
            </Badge>
          )}

          {!!sm.overdue_open_count && Number(sm.overdue_open_count) > 0 && (
            <Badge bg="danger">Overdue: {sm.overdue_open_count}</Badge>
          )}
        </div>

        {sm.last_disposisi_at && <div className="text-muted small">Last: {formatDateDMY(sm.last_disposisi_at)}</div>}
      </>
    );
  };

  const renderAction = (sm) => {
    if (tab === "not_disposed") {
      return (
        <button className="btn btn-sm btn-primary" onClick={() => openDisposisi(sm)}>
          Buat Disposisi
        </button>
      );
    }

    return (
      <a
        className={`btn btn-sm ${tab === "completed" ? "btn-outline-success" : "btn-outline-primary"}`}
        href={`/dashboard/surat-masuk/${sm.id}/monitoring`}
      >
        {tab === "completed" ? "Lihat" : "Monitoring"}
      </a>
    );
  };

  return (
    <>
      <Card className="bg-white border-0 rounded-3 mb-4">
        <Card.Body className="p-0">
          <Breadcrumbs />

          <div className="p-4 pt-3 d-flex justify-content-between align-items-center">
            <div>
              <h4 className="mb-1">Disposisi Surat Masuk</h4>
              <div className="text-muted small">
                {TABS.find((t) => t.key === tab)?.label} • {items.length} data
              </div>
            </div>
          </div>

          {notice.text && (
            <div className={`alert alert-${notice.type} mx-4 mt-0 mb-3`} role="alert">
              {notice.text}
            </div>
          )}

          <div className="px-4 pb-3 d-flex gap-2 flex-wrap align-items-center">
            {TABS.map((t) => (
              <button
                key={t.key}
                className={`btn btn-sm ${tab === t.key ? "btn-primary" : "btn-outline-primary"}`}
                onClick={() => setTab(t.key)}
              >
                {t.label}
              </button>
            ))}

            <div style={{ width: 16 }} />

            <div style={{ maxWidth: 360, flex: "1 1 320px" }}>
              <input
                type="text"
                className="form-control"
                placeholder="Cari nomor surat / asal / perihal..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <button className="btn btn-outline-secondary btn-sm" onClick={fetchQueue}>
              Refresh
            </button>
          </div>

          <div className="table-responsive">
            <Table className="align-middle mb-0">
              <thead>
                <tr>
                  <th style={{ width: 120 }}>Tgl Terima</th>
                  <th>Surat</th>
                  <th style={{ width: 180 }}>Unit</th>
                  <th style={{ width: 260 }}>Progress</th>
                  <th style={{ width: 90 }}>File</th>
                  <th style={{ width: 140 }}>Aksi</th>
                </tr>
              </thead>

              <tbody>
                {items.map((sm) => (
                  <tr key={sm.id}>
                    <td>{formatDateDMY(sm.tanggal_terima)}</td>

                    <td>
                      <div className="fw-semibold">{safeStr(sm.nomor_surat) || "-"}</div>
                      <div className="text-muted small">
                        {safeStr(sm.nomor_agenda) ? `${sm.nomor_agenda} • ` : ""}
                        {safeStr(sm.asal_surat) || "-"}
                      </div>
                      <div className="text-muted small">{safeStr(sm.perihal) || "-"}</div>
                    </td>

                    <td>{sm.display_unit_name || sm.unit_name || "-"}</td>

                    <td>{renderProgress(sm)}</td>

                    <td>{sm.file_surat ? <Badge bg="secondary">Ada</Badge> : <span className="text-muted">-</span>}</td>

                    <td>{renderAction(sm)}</td>
                  </tr>
                ))}

                {!items.length && !loading && (
                  <tr>
                    <td colSpan="6" className="text-center py-4 text-muted">
                      Tidak ada data
                    </td>
                  </tr>
                )}

                {loading && (
                  <tr>
                    <td colSpan="6" className="text-center py-4 text-muted">
                      Memuat...
                    </td>
                  </tr>
                )}
              </tbody>
            </Table>
          </div>
        </Card.Body>
      </Card>

      <BuatDisposisiModal show={showModal} onClose={closeModal} token={token} surat={selectedSurat} onSubmit={submitDisposisi} />
    </>
  );
}