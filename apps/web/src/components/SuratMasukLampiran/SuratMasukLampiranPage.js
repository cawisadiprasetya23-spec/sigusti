"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useSession } from "next-auth/react";
import { Card, Badge, Button, ListGroup } from "react-bootstrap";
import SuratMasukBreadcrumbs from "@/components/SuratMasukShared/SuratMasukBreadcrumbs";
import { suratMasukFileUrl } from "@/lib/files/url";

function isPdf(filename = "") {
  return filename.toLowerCase().endsWith(".pdf");
}
function isImage(filename = "") {
  const f = filename.toLowerCase();
  return f.endsWith(".jpg") || f.endsWith(".jpeg") || f.endsWith(".png");
}

export default function SuratMasukLampiranPage({ suratMasukId }) {
  const { data: session } = useSession();
  const token = session?.backendToken;
  const apiBase = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000";

  const [data, setData] = useState(null);
  const [notice, setNotice] = useState({ type: "", text: "" });
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState(null);

  const timelineUrl = useMemo(
    () => `${apiBase}/api/surat-masuk/${suratMasukId}/timeline`,
    [apiBase, suratMasukId]
  );

  const fetchData = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      const res = await fetch(timelineUrl, { headers: { Authorization: `Bearer ${token}` } });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.message || "Gagal memuat lampiran");
      setData(json.data);
      setNotice({ type: "", text: "" });
    } catch (err) {
      console.error(err);
      setNotice({ type: "danger", text: err.message || "Gagal memuat lampiran" });
      setData(null);
    } finally {
      setLoading(false);
    }
  }, [token, timelineUrl]);

  useEffect(() => {
    if (token) fetchData();
  }, [token, fetchData]);

  const files = useMemo(() => {
    const result = [];

    const suratFile = data?.surat?.file_surat;
    if (suratFile) {
      const url = suratMasukFileUrl(suratFile); // ✅ FIX
      if (url) {
        result.push({ kind: "surat", label: "Surat Utama", filename: suratFile, url });
      }
    }

    for (const e of data?.events || []) {
      if (e.type === "tindak_lanjut_file" && e.ref?.filename) {
        result.push({
          kind: "tindak_lanjut",
          label: `Lampiran Tindak Lanjut (Disposisi #${e.ref?.disposisi_id || "-"})`,
          filename: e.ref.filename,
          url: `${apiBase}/uploads/tindak-lanjut/${encodeURIComponent(e.ref.filename)}`,
        });
      }
    }

    return result;
  }, [data, apiBase]);

  useEffect(() => {
    if (!selected && files.length > 0) setSelected(files[0]);
  }, [files, selected]);

  const renderPreview = () => {
    if (!selected) return <div className="text-muted">Pilih lampiran untuk preview.</div>;

    if (isPdf(selected.filename)) {
      return (
        <iframe
          title="PDF Preview"
          src={selected.url}
          style={{ width: "100%", height: "70vh", border: "1px solid #e5e5e5", borderRadius: 8 }}
        />
      );
    }

    if (isImage(selected.filename)) {
      return (
        <img
          src={selected.url}
          alt={selected.filename}
          style={{
            width: "100%",
            maxHeight: "70vh",
            objectFit: "contain",
            border: "1px solid #e5e5e5",
            borderRadius: 8,
          }}
        />
      );
    }

    return (
      <div className="text-muted">
        Preview tidak didukung.{" "}
        <a href={selected.url} target="_blank" rel="noreferrer">
          Download / Buka
        </a>
      </div>
    );
  };

  return (
    <>
      <SuratMasukBreadcrumbs suratMasukId={suratMasukId} active="Lampiran & Preview" />

      <Card className="bg-white border-0 rounded-3 mb-4">
        <Card.Body>
          <div className="d-flex justify-content-between align-items-center mb-3">
            <div>
              <h4 className="mb-1">Lampiran & Preview Surat Masuk</h4>
              <div className="text-muted small">Surat #{suratMasukId}</div>
            </div>
            <Button size="sm" variant="outline-secondary" onClick={fetchData}>
              Refresh
            </Button>
          </div>

          {notice.text && <div className={`alert alert-${notice.type}`}>{notice.text}</div>}

          <div className="row g-3">
            <div className="col-12 col-lg-4">
              <Card className="border">
                <Card.Body>
                  <div className="d-flex justify-content-between align-items-center mb-2">
                    <div className="fw-semibold">Daftar Lampiran</div>
                    <Badge bg="secondary">{files.length}</Badge>
                  </div>

                  {loading && <div className="text-muted">Memuat...</div>}
                  {!loading && files.length === 0 && <div className="text-muted">Belum ada lampiran.</div>}

                  {!loading && files.length > 0 && (
                    <ListGroup>
                      {files.map((f, idx) => (
                        <ListGroup.Item
                          key={`${f.kind}-${idx}`}
                          action
                          active={selected?.url === f.url}
                          onClick={() => setSelected(f)}
                        >
                          <div className="fw-semibold">{f.label}</div>
                          <div className="text-muted small">{f.filename}</div>
                        </ListGroup.Item>
                      ))}
                    </ListGroup>
                  )}

                  {selected && (
                    <div className="mt-3">
                      <a className="btn btn-outline-primary btn-sm" href={selected.url} target="_blank" rel="noreferrer">
                        Buka / Download
                      </a>
                    </div>
                  )}
                </Card.Body>
              </Card>
            </div>

            <div className="col-12 col-lg-8">
              <Card className="border">
                <Card.Body>
                  <div className="fw-semibold mb-2">Preview</div>
                  {renderPreview()}
                </Card.Body>
              </Card>
            </div>
          </div>
        </Card.Body>
      </Card>
    </>
  );
}