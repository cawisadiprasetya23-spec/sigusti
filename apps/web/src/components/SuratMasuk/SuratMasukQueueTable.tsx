//ASLI
"use client";

import React, { useMemo, useState } from "react";
import { Alert, Badge, Button, Card, Dropdown, Form, Spinner, Table } from "react-bootstrap";
//import SuratMasukForm from "./SuratMasukForm";
import { formatDate } from "@/utils/formatDate";
import SuratMasukModalWrapper from "./SuratMasukModalWrapper";

const DISPOSISI_BADGE: Record<string, { label: string; bg: string }> = {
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
] as const;

const overlayStyle: React.CSSProperties = {
  position: "absolute",
  inset: 0,
  backgroundColor: "rgba(255,255,255,0.6)",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  zIndex: 2,
};

type Props = {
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
  handleSubmit: (data: any) => Promise<void> | void;

  showModal: boolean;
  setShowModal: (v: boolean) => void;
  editData: any;

  page: number;
  setPage: (v: number) => void;
  lastPage: number;
  total: number;
  limit: number;

  onExportXlsx: () => void;
  onExportCsv: () => void;
  exportingXlsx: boolean;
  exportingCsv: boolean;
};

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
}: Props) {
  const [visibleColumns, setVisibleColumns] = useState<Record<string, boolean>>(() =>
    COLUMN_CONFIG.reduce((acc, col) => ({ ...acc, [col.key]: col.defaultVisible }), {})
  );

  const [sortConfig, setSortConfig] = useState<{ key: string | null; direction: "asc" | "desc" }>({
    key: "tanggal_terima",
    direction: "desc",
  });

  const toggleColumn = (key: string) => {
    setVisibleColumns((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSort = (key: string) => {
    setSortConfig((prev) =>
      prev.key === key ? { key, direction: prev.direction === "asc" ? "desc" : "asc" } : { key, direction: "asc" }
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
    <>
    <div>
      {notice.type && (
        <Alert variant={notice.type} onClose={clearNotice} dismissible className="mb-3">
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
              <Dropdown.Item key={col.key} onClick={() => toggleColumn(col.key)}>
                <Form.Check type="checkbox" label={col.label} checked={!!visibleColumns[col.key]} readOnly />
              </Dropdown.Item>
            ))}
          </Dropdown.Menu>
        </Dropdown>

        <Button size="sm" variant="outline-success" onClick={onExportXlsx} disabled={exportingXlsx}>
          {exportingXlsx ? "Mengekspor..." : "Export XLSX"}
        </Button>

        <Button size="sm" variant="outline-secondary" onClick={onExportCsv} disabled={exportingCsv}>
          {exportingCsv ? "Mengekspor..." : "Export CSV"}
        </Button>

        <Button size="sm" variant="primary" onClick={handleAddNew}>
          console.log("Tambah diklik");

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
        {/* TABLE hanya tampil di md+ (tablet/desktop) */}
        <div className="d-none d-md-block">
          <div className="table-responsive" style={{ overflowX: "auto" }}>
            <Table
              bordered
              hover
              className="mb-0"
              style={{
                width: "100%",
                tableLayout: "fixed", // kolom mengikuti lebar container
              }}
            >
              <thead className="table-light">
                <tr>
                  <th style={{ width: 60 }}>No</th>

                  {visibleColumns.agenda && (
                    <th
                      style={{ cursor: "pointer" }}
                      onClick={() => handleSort("tanggal_terima")}
                    >
                      Agenda & Tanggal
                    </th>
                  )}

                  {visibleColumns.nomor_surat && (
                    <th
                      style={{ cursor: "pointer" }}
                      onClick={() => handleSort("nomor_surat")}
                    >
                      Nomor Surat
                    </th>
                  )}

                  {visibleColumns.asal_surat && (
                    <th
                      style={{ cursor: "pointer" }}
                      onClick={() => handleSort("asal_surat")}
                    >
                      Asal Surat
                    </th>
                  )}

                  {visibleColumns.perihal && <th>Perihal</th>}
                  {visibleColumns.unit_name && <th>Unit Tujuan</th>}
                  {visibleColumns.disposisi_state && <th>Disposisi</th>}

                  <th style={{ width: 140 }}>Aksi</th>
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
                        <td style={{ wordBreak: "break-word" }}>
                          <div className="fw-bold" style={{ wordBreak: "break-word" }}>
                            {item.nomor_agenda || "-"}
                          </div>
                          <div className="text-muted small">
                            {formatDate(item.tanggal_terima)}
                          </div>
                        </td>
                      )}

                      {visibleColumns.nomor_surat && (
                        <td style={{ wordBreak: "break-word" }}>
                          {item.nomor_surat || "-"}
                        </td>
                      )}

                      {visibleColumns.asal_surat && (
                        <td style={{ wordBreak: "break-word" }}>
                          {item.asal_surat || "-"}
                        </td>
                      )}

                      {visibleColumns.perihal && (
                        <td style={{ whiteSpace: "pre-wrap", wordBreak: "break-word" }}>
                          {item.perihal || "-"}
                        </td>
                      )}

                      {visibleColumns.unit_name && (
                        <td style={{ wordBreak: "break-word" }}>
                          {item.unit_tujuan || "-"}
                        </td>
                      )}

                      {visibleColumns.disposisi_state && (
                        <td style={{ wordBreak: "break-word" }}>
                          <Badge
                            bg={
                              DISPOSISI_BADGE[item.disposisi_state]?.bg || "secondary"
                            }
                          >
                            {DISPOSISI_BADGE[item.disposisi_state]?.label || "-"}
                          </Badge>
                        </td>
                      )}

                      <td>
                        <div className="d-flex flex-wrap gap-2">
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
                            Hapus
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </Table>
          </div>
        </div>

        {/* CARD hanya tampil di <md (mobile) */}
        <div className="d-block d-md-none p-3">
          {!loading && sortedItems.length === 0 && (
            <div className="text-center py-4 text-muted">Tidak ada data ditemukan</div>
          )}

          {sortedItems.map((item, idx) => {
            const nomor = idx + 1 + (page - 1) * limit;

            const badgeBg = DISPOSISI_BADGE[item.disposisi_state]?.bg || "secondary";
            const badgeLabel =
              DISPOSISI_BADGE[item.disposisi_state]?.label || "-";

            return (
              <Card key={item.id || idx} className="mb-3 shadow-sm">
                <Card.Body>
                  <div className="d-flex justify-content-between align-items-start gap-3">
                    <div style={{ minWidth: 0 }}>
                      <div className="text-muted small">No</div>
                      <div className="fw-semibold">{nomor}</div>
                    </div>

                    <div className="text-end">
                      <Badge bg={badgeBg}>{badgeLabel}</Badge>
                    </div>
                  </div>

                  <hr className="my-3" />

                  {visibleColumns.agenda && (
                    <div className="mb-2">
                      <div className="text-muted small">Agenda & Tanggal</div>
                      <div className="fw-semibold" style={{ wordBreak: "break-word" }}>
                        {item.nomor_agenda || "-"}
                      </div>
                      <div className="text-muted small">
                        {formatDate(item.tanggal_terima)}
                      </div>
                    </div>
                  )}

                  {visibleColumns.nomor_surat && (
                    <div className="mb-2">
                      <div className="text-muted small">Nomor Surat</div>
                      <div style={{ wordBreak: "break-word" }}>
                        {item.nomor_surat || "-"}
                      </div>
                    </div>
                  )}

                  {visibleColumns.asal_surat && (
                    <div className="mb-2">
                      <div className="text-muted small">Asal Surat</div>
                      <div style={{ wordBreak: "break-word" }}>
                        {item.asal_surat || "-"}
                      </div>
                    </div>
                  )}

                  {visibleColumns.perihal && (
                    <div className="mb-2">
                      <div className="text-muted small">Perihal</div>
                      <div style={{ whiteSpace: "pre-wrap", wordBreak: "break-word" }}>
                        {item.perihal || "-"}
                      </div>
                    </div>
                  )}

                  {visibleColumns.unit_name && (
                    <div className="mb-2">
                      <div className="text-muted small">Unit Tujuan</div>
                      <div style={{ wordBreak: "break-word" }}>
                        {item.unit_tujuan || "-"}
                      </div>
                    </div>
                  )}

                  <div className="d-flex flex-wrap gap-2 mt-3">
                    <Button
                      size="sm"
                      variant="outline-primary"
                      className="flex-grow-1"
                      onClick={() => handleEdit(item.id)}
                    >
                      Edit
                    </Button>
                    <Button
                      size="sm"
                      variant="outline-danger"
                      className="flex-grow-1"
                      onClick={() => handleDelete(item.id)}
                    >
                      Hapus
                    </Button>
                  </div>
                </Card.Body>
              </Card>
            );
          })}
        </div>
      </Card.Body>
      </Card>

      <div className="d-flex justify-content-between align-items-center mt-3">
        <div className="text-muted small">Total: {total} data</div>

        <div className="d-flex gap-2">
          <Button size="sm" variant="outline-secondary" disabled={page <= 1} onClick={() => setPage(page - 1)}>
            Prev
          </Button>

          <span className="small align-self-center">
            Halaman {page} / {lastPage}
          </span>

          <Button size="sm" variant="outline-secondary" disabled={page >= lastPage} onClick={() => setPage(page + 1)}>
            Next
          </Button>
        </div>
      </div>

    </div>
    <SuratMasukModalWrapper
      show={showModal}
      onClose={() => setShowModal(false)}
      onSubmit={handleSubmit}
      editData={editData}
      oldFile={editData?.file_surat ?? null}
    />  
    </> 
  );
}  