"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useSession } from "next-auth/react";
import { Card, Badge, Table, Button } from "react-bootstrap";
import SuratMasukBreadcrumbs from "@/components/SuratMasukShared/SuratMasukBreadcrumbs";

function formatDateTimeDMYHM(input) {
  if (!input) return "-";
  const d = new Date(input);
  if (Number.isNaN(d.getTime())) return "-";
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const yyyy = d.getFullYear();
  const hh = String(d.getHours()).padStart(2, "0");
  const mi = String(d.getMinutes()).padStart(2, "0");
  return `${dd}-${mm}-${yyyy} ${hh}:${mi}`;
}

function typeBadge(type) {
  const t = (type || "").toLowerCase();
  if (t.includes("disposisi")) return <Badge bg="primary">Disposisi</Badge>;
  if (t.includes("tindak_lanjut")) return <Badge bg="success">Tindak Lanjut</Badge>;
  if (t.includes("file")) return <Badge bg="secondary">Lampiran</Badge>;
  if (t.includes("audit")) return <Badge bg="warning" text="dark">Audit</Badge>;
  return <Badge bg="light" text="dark">Surat</Badge>;
}

export default function SuratMasukTimelinePage({ suratMasukId }) {
  const { data: session } = useSession();
  const token = session?.backendToken;
  const apiBase = "http://localhost:5000";

  const [data, setData] = useState(null);
  const [notice, setNotice] = useState({ type: "", text: "" });
  const [loading, setLoading] = useState(false);

  const url = useMemo(() => `${apiBase}/api/surat-masuk/${suratMasukId}/timeline`, [apiBase, suratMasukId]);

  const fetchData = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      const res = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.message || "Gagal memuat timeline");
      setData(json.data);
      setNotice({ type: "", text: "" });
    } catch (err) {
      console.error(err);
      setNotice({ type: "danger", text: err.message || "Gagal memuat timeline" });
      setData(null);
    } finally {
      setLoading(false);
    }
  }, [token, url]);

  useEffect(() => {
    if (token) fetchData();
  }, [token, fetchData]);

  return (
    <>
      <SuratMasukBreadcrumbs suratMasukId={suratMasukId} active="Timeline & Log" />

      <Card className="bg-white border-0 rounded-3 mb-4">
        <Card.Body>
          <div className="d-flex justify-content-between align-items-center mb-3">
            <div>
              <h4 className="mb-1">Timeline & Log Surat Masuk</h4>
              <div className="text-muted small">Surat #{suratMasukId}</div>
            </div>
            <Button size="sm" variant="outline-secondary" onClick={fetchData}>
              Refresh
            </Button>
          </div>

          {notice.text && <div className={`alert alert-${notice.type}`}>{notice.text}</div>}

          <div className="table-responsive">
            <Table className="align-middle">
              <thead>
                <tr>
                  <th style={{ width: 170 }}>Waktu</th>
                  <th style={{ width: 140 }}>Jenis</th>
                  <th>Kejadian</th>
                  <th>Detail</th>
                </tr>
              </thead>
              <tbody>
                {(data?.events || []).map((e, idx) => (
                  <tr key={`${e.type}-${idx}`}>
                    <td className="text-muted small">{formatDateTimeDMYHM(e.time)}</td>
                    <td>{typeBadge(e.type)}</td>
                    <td className="fw-semibold">{e.title}</td>
                    <td>{e.detail || "-"}</td>
                  </tr>
                ))}

                {!loading && (!data?.events || data.events.length === 0) && (
                  <tr>
                    <td colSpan={4} className="text-center text-muted py-4">
                      Tidak ada event
                    </td>
                  </tr>
                )}

                {loading && (
                  <tr>
                    <td colSpan={4} className="text-center text-muted py-4">
                      Memuat...
                    </td>
                  </tr>
                )}
              </tbody>
            </Table>
          </div>
        </Card.Body>
      </Card>
    </>
  );
}