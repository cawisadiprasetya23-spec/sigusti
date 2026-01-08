"use client";

import { useEffect, useMemo, useState } from "react";
import { fetchSuratKeluar, submitReview } from "@/lib/api/suratKeluar";

export default function SuratKeluarDraftPage() {
  const [rows, setRows] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

  const status = "draft";

  const load = async () => {
    setLoading(true);
    setErr("");
    try {
      const data = await fetchSuratKeluar({ status, search });
      setRows(data);
    } catch (e) {
      setErr(e.message || "Error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filtered = useMemo(() => rows, [rows]);

  return (
    <div style={{ padding: 16 }}>
      <h2>Surat Keluar — Draft</h2>

      <div style={{ display: "flex", gap: 8, margin: "12px 0" }}>
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Cari perihal/tujuan/nomor..."
          style={{ padding: 8, minWidth: 320 }}
        />
        <button onClick={load} style={{ padding: "8px 12px" }}>
          Cari
        </button>
      </div>

      {loading && <div>Loading...</div>}
      {err && <div style={{ color: "red" }}>{err}</div>}

      {!loading && !err && (
        <table width="100%" border="1" cellPadding="8" style={{ borderCollapse: "collapse" }}>
          <thead>
            <tr>
              <th>ID</th>
              <th>Tanggal Surat</th>
              <th>Tujuan</th>
              <th>Perihal</th>
              <th>Status</th>
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((r) => (
              <tr key={r.id}>
                <td>{r.id}</td>
                <td>{r.tanggal_surat || "-"}</td>
                <td>{r.tujuan || "-"}</td>
                <td>{r.perihal}</td>
                <td>{r.status}</td>
                <td>
                  <button
                    onClick={async () => {
                      await submitReview(r.id);
                      await load();
                    }}
                  >
                    Submit Review
                  </button>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan="6" align="center">
                  Tidak ada data
                </td>
              </tr>
            )}
          </tbody>
        </table>
      )}
    </div>
  );
}