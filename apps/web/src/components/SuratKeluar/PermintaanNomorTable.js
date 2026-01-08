//D:\surat-menyurat-monorepo\apps\web\src\components\SuratKeluar\PermintaanNomorTable.js
"use client";

import { useCallback, useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { Button, Table, Badge } from "react-bootstrap";
import PermintaanNomorForm from "./PermintaanNomorForm";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE || "http://localhost:5000";

export default function PermintaanNomorTable() {
  const { data: session } = useSession();
  const token = session?.backendToken;

  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState({ type: "", text: "" });

  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState(null);

  const [submittingId, setSubmittingId] = useState(null);

  // Auto clear notice
  useEffect(() => {
    if (!notice.text) return;
    const t = setTimeout(() => setNotice({ type: "", text: "" }), 3000);
    return () => clearTimeout(t);
  }, [notice]);

  // Fetch data (draft + nomor_requested)
  const fetchData = useCallback(async () => {
    if (!token) return;

    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/surat-keluar?status=draft`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const jsonDraft = await res.json();

      const res2 = await fetch(`${API_BASE}/api/surat-keluar?status=nomor_requested`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const jsonReq = await res2.json();

      const merged = [
        ...(jsonDraft.success ? jsonDraft.data : []),
        ...(jsonReq.success ? jsonReq.data : []),
      ];

      setData(merged);
    } catch (err) {
      console.error("FETCH ERROR:", err);
      setNotice({ type: "danger", text: "Gagal fetch data" });
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const statusBadge = (status) => {
    if (status === "draft") return <Badge bg="secondary">Draft</Badge>;
    if (status === "nomor_requested") return <Badge bg="warning">Menunggu Penomoran</Badge>;
    if (status === "numbered") return <Badge bg="success">Sudah Bernomor</Badge>;
    return <Badge bg="info">{status}</Badge>;
  };

  // Ajukan penomoran
  const handleSubmitNomor = useCallback(
    async (id) => {
      if (!token) return;

      if (!confirm("Ajukan penomoran untuk surat ini?")) return;

      setSubmittingId(id);

      try {
        const res = await fetch(`${API_BASE}/api/surat-keluar/${id}/submit-nomor-request`, {
          method: "POST",
          headers: { Authorization: `Bearer ${token}` },
        });
        const json = await res.json();

        if (json.success) {
          setNotice({ type: "success", text: json.message });
          fetchData();
        } else {
          setNotice({ type: "danger", text: json.message });
        }
      } catch (err) {
        console.error("SUBMIT ERROR:", err);
        setNotice({ type: "danger", text: "Gagal submit" });
      } finally {
        setSubmittingId(null);
      }
    },
    [token, fetchData]
  );

  return (
    <>
      <Button
        variant="primary"
        className="mb-3"
        onClick={() => {
          setEditItem(null);
          setShowModal(true);
        }}
      >
        + Permintaan Nomor Surat
      </Button>

      {notice.text && (
        <div className={`alert alert-${notice.type} mb-3`}>{notice.text}</div>
      )}

      <Table hover>
        <thead>
          <tr>
            <th>Perihal</th>
            <th>Tujuan</th>
            <th>Status</th>
            <th>Nomor Surat</th>
            <th>Aksi</th>
          </tr>
        </thead>

        <tbody>
          {data.map((item) => (
            <tr key={item.id}>
              <td>{item.perihal}</td>
              <td>{item.tujuan}</td>
              <td>{statusBadge(item.status)}</td>
              <td>{item.nomor_surat || "-"}</td>
              <td>
                <Button
                  size="sm"
                  variant="outline-secondary"
                  className="me-2"
                  onClick={() => {
                    setEditItem(item);
                    setShowModal(true);
                  }}
                >
                  Edit
                </Button>

                {item.status === "draft" && (
                  <Button
                    size="sm"
                    variant="outline-success"
                    disabled={submittingId === item.id}
                    onClick={() => handleSubmitNomor(item.id)}
                  >
                    {submittingId === item.id ? "Mengirim..." : "Ajukan Penomoran"}
                  </Button>
                )}

                {item.status === "nomor_requested" && <span>Proses...</span>}
              </td>
            </tr>
          ))}

          {!data.length && !loading && (
            <tr>
              <td colSpan="5" className="text-center py-4 text-muted">
                Tidak ada data
              </td>
            </tr>
          )}

          {loading && (
            <tr>
              <td colSpan="5" className="text-center py-4 text-muted">
                Memuat...
              </td>
            </tr>
          )}
        </tbody>
      </Table>

      <PermintaanNomorForm
        show={showModal}
        defaultValue={editItem}
        onClose={() => {
          setShowModal(false);
          setEditItem(null);
        }}
        onSubmit={() => {
          setShowModal(false);
          setEditItem(null);
          fetchData();
        }}
      />
    </>
  );
}
