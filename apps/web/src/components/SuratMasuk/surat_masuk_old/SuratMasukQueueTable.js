"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Card,
  Table,
  Form,
  Button,
  Alert,
  Spinner,
  Badge,
  Dropdown,
} from "react-bootstrap";
import SuratMasukForm from "./SuratMasukForm";
import { useRouter } from "next/navigation";
import { exportToXLSX } from "@/utils/exportToXLSX";
import { SuratMasukService } from "@/lib/services/SuratMasukService";

const DISPOSISI_BADGE = {
  not_disposed: { label: "Belum Didisposisi", bg: "warning" },
  in_disposition: { label: "Dalam Proses", bg: "info" },
  completed: { label: "Selesai", bg: "success" },
};

function formatDateDDMMYYYY(dateStr) {
  if (!dateStr) return "-";
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return "-";
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const yyyy = d.getFullYear();
  return `${dd}-${mm}-${yyyy}`;
}

const COLUMN_CONFIG = [
  { key: "agenda", label: "Agenda & Tanggal", defaultVisible: true },
  { key: "nomor_surat", label: "Nomor Surat", defaultVisible: true },
  { key: "asal_surat", label: "Asal Surat", defaultVisible: true },
  { key: "perihal", label: "Perihal", defaultVisible: true },
  { key: "unit_name", label: "Unit Tujuan", defaultVisible: true },
  { key: "disposisi_state", label: "Disposisi", defaultVisible: true },
];

export default function SuratMasukQueueTable({
  items = [],
  loading = false,
  notice = { type: "", text: "" },
  state,
  setState,
  search,
  setSearch,
  handleAddNew,
  handleEdit,
  handleDelete,
  handleSubmit,
  showModal,
  setShowModal,
  editData,
  setEditData,
  page,
  setPage,
  lastPage,
  total,
  limit,
  onExportXlsx,
  onExportCsv,
  exportingXlsx,
  exportingCsv,
}) {
  const router = useRouter();

  // ==========================
  // STATE
  // ==========================
  const [visibleColumns, setVisibleColumns] = useState(() =>
    COLUMN_CONFIG.reduce(
      (acc, col) => ({ ...acc, [col.key]: col.defaultVisible }),
      {}
    )
  );

  const [sortConfig, setSortConfig] = useState({
    key: "tanggal_terima",
    direction: "desc",
  });

  // ==========================
  // REFS
  // ==========================
  const observerRef = useRef(null);
  const loadMoreRef = useRef(null);

  const safePage = Number(page) || 1;
  const safeLimit = Number(limit) || 10;

  // ==========================
  // SORTING
  // ==========================
  const sortedItems = useMemo(() => {
    if (!sortConfig.key) return items;

    return [...items].sort((a, b) => {
      const { key, direction } = sortConfig;

      let va = a[key];
      let vb = b[key];

      if (key === "tanggal_terima") {
        va = new Date(a.tanggal_terima || 0).getTime();
        vb = new Date(b.tanggal_terima || 0).getTime();
      }

      if (va == null) va = "";
      if (vb == null) vb = "";

      if (va < vb) return direction === "asc" ? -1 : 1;
      if (va > vb) return direction === "asc" ? 1 : -1;
      return 0;
    });
  }, [items, sortConfig]);

  // ==========================
  // COLUMN TOGGLE
  // ==========================
  const toggleColumn = (key) => {
    setVisibleColumns((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  // ==========================
  // SORT HANDLER
  // ==========================
  const handleSort = (key) => {
    setSortConfig((prev) =>
      prev.key === key
        ? { key, direction: prev.direction === "asc" ? "desc" : "asc" }
        : { key, direction: "asc" }
    );
  };

  const nomorUrut = (idx) => idx + 1 + (safePage - 1) * safeLimit;

  // ==========================
  // INFINITE SCROLL
  // ==========================
  useEffect(() => {
    if (!loadMoreRef.current) return;

    if (observerRef.current) observerRef.current.disconnect();

    observerRef.current = new IntersectionObserver(
      (entries) => {
        const first = entries[0];
        if (first.isIntersecting && !loading && safePage < lastPage) {
          setPage(safePage + 1);
        }
      },
      { threshold: 1.0 }
    );

    observerRef.current.observe(loadMoreRef.current);

    return () => observerRef.current?.disconnect();
  }, [loading, safePage, lastPage, setPage]);

  // ==========================
  // RENDER
  // ==========================
  return (
    <>
      <Card className="mb-3">
        <Card.Header className="d-flex flex-wrap gap-2 justify-content-between align-items-center">
          <strong>Surat Masuk (Queue)</strong>

          <div className="d-flex flex-wrap gap-2 align-items-center">
            <Form.Select
              size="sm"
              value={state}
              onChange={(e) => {
                setPage(1);
                setState(e.target.value);
              }}
              style={{ minWidth: 180 }}
            >
              <option value="all">Semua Status</option>
              <option value="not_disposed">Belum Didisposisi</option>
              <option value="in_disposition">Dalam Proses</option>
              <option value="completed">Selesai</option>
            </Form.Select>

            <Form.Control
              size="sm"
              type="text"
              placeholder="Cari nomor, asal, perihal..."
              value={search}
              onChange={(e) => {
                setPage(1);
                setSearch(e.target.value);
              }}
              style={{ minWidth: 200 }}
            />

            <Dropdown align="end">
              <Dropdown.Toggle size="sm" variant="outline-secondary">
                Kolom
              </Dropdown.Toggle>
              <Dropdown.Menu>
                {COLUMN_CONFIG.map((col) => (
                  <Dropdown.Item
                    key={col.key}
                    onClick={() => toggleColumn(col.key)}
                  >
                    <Form.Check
                      type="checkbox"
                      label={col.label}
                      checked={visibleColumns[col.key]}
                      readOnly
                    />
                  </Dropdown.Item>
                ))}
              </Dropdown.Menu>
            </Dropdown>

            <Button
              size="sm"
              variant="outline-success"
              onClick={onExportXlsx}
              disabled={exportingXlsx}
            >
              {exportingXlsx ? "Mengekspor..." : "Export XLSX"}
            </Button>

            <Button
              size="sm"
              variant="outline-secondary"
              onClick={onExportCsv}
              disabled={exportingCsv}
            >
              {exportingCsv ? "Mengekspor..." : "Export CSV"}
            </Button>

            <Button size="sm" variant="primary" onClick={handleAddNew}>
              + Tambah Surat 2
            </Button>
          </div>

        </Card.Header>

        <Card.Body>
          {notice.text && (
            <Alert
              variant={notice.type || "info"}
              onClose={notice.onClose}
              dismissible
            >
              {notice.text}
            </Alert>
          )}

          {loading && items.length === 0 && (
            <div className="text-center py-4">
              <Spinner animation="border" size="sm" /> Memuat data...
            </div>
          )}

          {/* DESKTOP TABLE + STICKY HEADER */}
          <div className="table-responsive-desktop table-sticky-header">
            <Table striped bordered hover size="sm">
              <thead>
                <tr>
                  <th style={{ width: 60 }}>#</th>
                  {visibleColumns.agenda && (
                    <th onClick={() => handleSort("tanggal_terima")}>
                      Agenda & Tanggal{" "}
                      {sortConfig.key === "tanggal_terima" &&
                        (sortConfig.direction === "asc" ? "▲" : "▼")}
                    </th>
                  )}
                  {visibleColumns.nomor_surat && (
                    <th onClick={() => handleSort("nomor_surat")}>
                      Nomor Surat{" "}
                      {sortConfig.key === "nomor_surat" &&
                        (sortConfig.direction === "asc" ? "▲" : "▼")}
                    </th>
                  )}
                  {visibleColumns.asal_surat && (
                    <th onClick={() => handleSort("asal_surat")}>
                      Asal Surat{" "}
                      {sortConfig.key === "asal_surat" &&
                        (sortConfig.direction === "asc" ? "▲" : "▼")}
                    </th>
                  )}
                  {visibleColumns.perihal && <th>Perihal</th>}
                  {visibleColumns.unit_name && <th>Unit Tujuan</th>}
                  {visibleColumns.disposisi_state && <th>Disposisi</th>}
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {sortedItems.length === 0 && (
                  <tr>
                    <td colSpan={8} className="text-center text-muted">
                      Tidak ada data
                    </td>
                  </tr>
                )}

                {sortedItems.map((it, idx) => (
                  <tr key={idx}>
                    <td>{nomorUrut(idx)}</td>
                    {visibleColumns.agenda && (
                      <td>
                        <div className="fw-semibold">{it.nomor_agenda}</div>
                        <div className="text-muted small">
                          {formatDateDDMMYYYY(it.tanggal_terima)}
                        </div>
                      </td>
                    )}
                    {visibleColumns.nomor_surat && <td>{it.nomor_surat}</td>}
                    {visibleColumns.asal_surat && <td>{it.asal_surat}</td>}
                    {visibleColumns.perihal && <td>{it.perihal}</td>}
                    {visibleColumns.unit_name && <td>{it.unit_name}</td>}
                    {visibleColumns.disposisi_state && (
                      <td>
                        <Badge bg={DISPOSISI_BADGE[it.disposisi_state]?.bg}>
                          {DISPOSISI_BADGE[it.disposisi_state]?.label}
                        </Badge>
                      </td>
                    )}
                    <td>
                      <div className="d-flex flex-column gap-1">
                        <Button
                          size="sm"
                          variant="outline-secondary"
                          onClick={() =>
                            router.push(
                              `/dashboard/surat-masuk/${it.id}/lampiran`
                            )
                          }
                        >
                          Preview
                        </Button>
                        <Button
                          size="sm"
                          variant="outline-primary"
                          onClick={() => handleEdit(it.id)}
                        >
                          Edit
                        </Button>
                        <Button
                          size="sm"
                          variant="outline-danger"
                          onClick={() => handleDelete(it.id)}
                        >
                          Hapus
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
            <div ref={loadMoreRef} className="py-2 text-center text-muted">
              {loading && items.length > 0
                ? "Memuat lagi..."
                : safePage >= lastPage
                ? "Tidak ada data lagi"
                : "Scroll untuk memuat lagi"}
            </div>
          </div>

          {/* MOBILE CARD MODE */}
          <div className="table-responsive-mobile">
            {sortedItems.length === 0 && !loading && (
              <div className="text-center text-muted py-3">
                Tidak ada data
              </div>
            )}

            {sortedItems.map((it, idx) => (
              <Card key={idx} className="mb-2 shadow-sm">
                <Card.Body>
                  <div className="d-flex justify-content-between">
                    <div className="fw-bold">
                      #{nomorUrut(idx)} — {it.nomor_agenda}
                    </div>
                    <Badge bg={DISPOSISI_BADGE[it.disposisi_state]?.bg}>
                      {DISPOSISI_BADGE[it.disposisi_state]?.label}
                    </Badge>
                  </div>
                  <div className="text-muted small mb-2">
                    {formatDateDDMMYYYY(it.tanggal_terima)}
                  </div>
                  <div className="mb-1">
                    <strong>Nomor:</strong> {it.nomor_surat}
                  </div>
                  <div className="mb-1">
                    <strong>Asal:</strong> {it.asal_surat}
                  </div>
                  <div className="mb-1">
                    <strong>Perihal:</strong> {it.perihal}
                  </div>
                  <div className="mb-2">
                    <strong>Unit:</strong> {it.unit_name}
                  </div>
                  <div className="d-flex gap-2">
                    <Button
                      size="sm"
                      variant="outline-secondary"
                      onClick={() =>
                        router.push(
                          `/dashboard/surat-masuk/${it.id}/lampiran`
                        )
                      }
                    >
                      Preview
                    </Button>
                    <Button
                      size="sm"
                      variant="outline-primary"
                      onClick={() => handleEdit(it.id)}
                    >
                      Edit
                    </Button>
                    <Button
                      size="sm"
                      variant="outline-danger"
                      onClick={() => handleDelete(it.id)}
                    >
                      Hapus
                    </Button>
                  </div>
                </Card.Body>
              </Card>
            ))}

            <div ref={loadMoreRef} className="py-2 text-center text-muted">
              {loading && items.length > 0
                ? "Memuat lagi..."
                : safePage >= lastPage
                ? "Tidak ada data lagi"
                : "Scroll untuk memuat lagi"}
            </div>
          </div>
        </Card.Body>
      </Card>

      {showModal && (
        <SuratMasukForm
          show={showModal}
          onClose={() => {
            setShowModal(false);
            setEditData(null);
          }}
          onSubmit={handleSubmit}
          defaultValue={editData}
        />
      )}
    </>
  );
}


