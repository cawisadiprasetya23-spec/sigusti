// apps/web/src/components/SuratMasuk/SuratMasukQueueTable.tsx
"use client";

import React from "react";
import { useMemo, useState } from "react";
import {
  Alert,
  Badge,
  Button,
  Card,
  Dropdown,
  Form,
  Spinner,
  Table,
} from "react-bootstrap";
import SuratMasukForm from "./SuratMasukForm";
import { formatDate } from "@/utils/formatDate";

const DISPOSISI_BADGE: Record<
  string,
  { label: string; bg: string }
> = {
  not_disposed: { label: "Belum Didisposisi", bg: "warning" },
  in_disposition: { label: "Dalam Proses", bg: "info" },
  completed: { label: "Selesai", bg: "success" },
};

const COLUMN_CONFIG = [
  { key: "agenda", label: "Agenda & Tanggal", defaultVisible: true },
  { key: "nomor_surat", label: "Nomor Surat", defaultVisible: true },
  { key: "asal_surat", label: "Asal Surat", defaultVisible: true },
  { key: "perihal", label: "Perihal", defaultVisible: true },
  { key: "unit_name", label: "Unit Tujuan", defaultVisible: true },
  { key: "disposisi_state", label: "Disposisi", defaultVisible: true },
];

// Tambahkan di atas (opsional, atau pakai class global)
const overlayStyle: React.CSSProperties = {
  position: "absolute",
  inset: 0,
  backgroundColor: "rgba(255,255,255,0.6)",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  zIndex: 2,
};

interface Option {
  label: string;
  value: number;
}

interface SuratMasukQueueTableProps {
  items: any[];
  loading: boolean;
  notice: { type: string; text: string };
  clearNotice: () => void;
  state: string;
  setState: (v: string) => void;
  search: string;
  setSearch: (v: string) => void;
  handleAddNew: () => void;
  handleEdit: (id: number | string) => void;
  handleDelete: (id: number | string) => void;
  handleSubmit: (data: any) => void; // nanti kita rapikan
  showModal: boolean;
  setShowModal: (v: boolean) => void;
  editData: any;
  setEditData: (v: any) => void;
  page: number;
  setPage: (v: number) => void;
  lastPage: number;
  total: number;
  limit: number;
  onExportXlsx: () => void;
  onExportCsv: () => void;
  exportingXlsx: boolean;
  exportingCsv: boolean;

  // ✅ tambahkan ini
  token?: string;
  jenisOptions: Option[];
  mediaOptions: Option[];
  sifatOptions: Option[];
  unitOptions: Option[];
  loadingMasters: boolean;
}

export default function SuratMasukQueueTable({
  items,
  loading,
  notice,
  clearNotice,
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
  page,
  setPage,
  lastPage,
  total,
  limit,
  onExportXlsx,
  onExportCsv,
  exportingXlsx,
  exportingCsv,
}: SuratMasukQueueTableProps) {
  const [visibleColumns, setVisibleColumns] = useState<Record<string, boolean>>(
    () =>
      COLUMN_CONFIG.reduce(
        (acc, col) => ({ ...acc, [col.key]: col.defaultVisible }),
        {}
      )
  );

  const [sortConfig, setSortConfig] = useState<{
    key: string | null;
    direction: "asc" | "desc";
  }>({
    key: "tanggal_terima",
    direction: "desc",
  });

  const toggleColumn = (key: string) => {
    setVisibleColumns((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSort = (key: string) => {
    setSortConfig((prev) =>
      prev.key === key
        ? { key, direction: prev.direction === "asc" ? "desc" : "asc" }
        : { key, direction: "asc" }
    );
  };

  const sortedItems = useMemo(() => {
    if (!sortConfig.key) return items;
    const sorted = [...items];
    sorted.sort((a, b) => {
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
    return sorted;
  }, [items, sortConfig]);

  return (
    <div>
      {notice.type && (
        <Alert
          variant={notice.type}
          onClose={clearNotice}
          dismissible
          className="mb-3"
        >
          {notice.text}
        </Alert>
      )}

      <div className="d-flex flex-wrap gap-2 align-items-center mb-3">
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
          + Tambah Surat
        </Button>
      </div>

      <Card className="shadow-sm" style={{ position: "relative" }}>
        {loading && ( 
          <div style={overlayStyle}> 
            <Spinner animation="border" variant="primary" /> 
          </div> 
        )}
        <Card.Body className="p-0">
          <Table responsive bordered hover className="mb-0">
            <thead className="table-light">
              <tr>
                <th style={{ width: 60 }}>No</th>

                {visibleColumns.agenda && (
                  <th
                    style={{ minWidth: 150, cursor: "pointer" }}
                    onClick={() => handleSort("tanggal_terima")}
                  >
                    Agenda & Tanggal
                  </th>
                )}

                {visibleColumns.nomor_surat && (
                  <th
                    style={{ minWidth: 180, cursor: "pointer" }}
                    onClick={() => handleSort("nomor_surat")}
                  >
                    Nomor Surat
                  </th>
                )}

                {visibleColumns.asal_surat && (
                  <th
                    style={{ minWidth: 180, cursor: "pointer" }}
                    onClick={() => handleSort("asal_surat")}
                  >
                    Asal Surat
                  </th>
                )}

                {visibleColumns.perihal && (
                  <th style={{ minWidth: 250 }}>Perihal</th>
                )}

                {visibleColumns.unit_name && (
                  <th style={{ minWidth: 180 }}>Unit Tujuan</th>
                )}

                {visibleColumns.disposisi_state && (
                  <th style={{ minWidth: 150 }}>Disposisi</th>
                )}

                <th style={{ width: 120 }}>Aksi</th>
              </tr>
            </thead>

            <tbody>
              {!loading && sortedItems.length === 0 && (
                <tr>
                  <td colSpan={10} className="text-center py-4 text-muted">
                    Tidak ada data ditemukan
                  </td>
                </tr>
              )}

              {!loading &&
                sortedItems.map((item, idx) => (
                  <tr key={item.id || idx}>
                    <td>{idx + 1 + (page - 1) * limit}</td>
                    {visibleColumns.agenda && (
                      <td>
                        <div className="fw-bold">
                          {item.nomor_agenda || "-"}
                        </div>
                        <div className="text-muted small">
                          {formatDate(item.tanggal_terima)}
                        </div>
                      </td>
                    )}
                    {visibleColumns.nomor_surat && (
                      <td>{item.nomor_surat || "-"}</td>
                    )}

                    {visibleColumns.asal_surat && (
                      <td>{item.asal_surat || "-"}</td>
                    )}

                    {visibleColumns.perihal && (
                      <td style={{ whiteSpace: "pre-wrap" }}>
                        {item.perihal || "-"}
                      </td>
                    )}

                    {visibleColumns.unit_name && (
                      <td>{item.unit_tujuan || "-"}</td>
                    )}

                    {visibleColumns.disposisi_state && (
                      <td>
                        <Badge
                          bg={
                            DISPOSISI_BADGE[item.disposisi_state]?.bg ||
                            "secondary"
                          }
                        >
                          {DISPOSISI_BADGE[item.disposisi_state]?.label ||
                            "-"}
                        </Badge>
                      </td>
                    )}

                    <td>
                      <div className="d-flex gap-2">
                        <Button
                          size="sm"
                          variant="outline-primary"
                          onClick={() => handleEdit(item.id)}
                        >
                          Edit
                        </Button>

                        <Button
                          size="sm"
                          variant="outline-danger"
                          onClick={() => handleDelete(item.id)}
                        >
                          Hapus tsx
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
            </tbody>
          </Table>
        </Card.Body>
      </Card>

      <div className="d-flex justify-content-between align-items-center mt-3">
        <div className="text-muted small">Total: {total} data</div>

        <div className="d-flex gap-2">
          <Button
            size="sm"
            variant="outline-secondary"
            disabled={page <= 1}
            onClick={() => setPage(page - 1)}
          >
            Prev
          </Button>

          <span className="small align-self-center">
            Halaman {page} / {lastPage}
          </span>

          <Button
            size="sm"
            variant="outline-secondary"
            disabled={page >= lastPage}
            onClick={() => setPage(page + 1)}
          >
            Next
          </Button>
        </div>
      </div>

<SuratMasukForm
  show={showModal}
  onClose={() => setShowModal(false)}
  onSubmit={handleSubmit}
  editData={editData}
  token={authToken}
  oldFile={editData?.file_surat ?? null}
  jenisOptions={jenisOptions}
  mediaOptions={mediaOptions}
  sifatOptions={sifatOptions}
  unitOptions={unitOptions}
  loadingMasters={loadingMasters}
/>
    </div>
  );
}
