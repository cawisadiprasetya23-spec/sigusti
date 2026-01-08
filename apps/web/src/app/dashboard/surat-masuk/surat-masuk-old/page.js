// apps/web/src/app/dashboard/surat-masuk/page.js
"use client";

import { useEffect, useState } from "react";
import { SuratMasukService } from "@/lib/services/SuratMasukService";
import SuratMasukQueueTable from "@/components/SuratMasuk/SuratMasukQueueTable";
import SuratMasukStats from "@/components/SuratMasuk/SuratMasukStats";
import { exportToCSV } from "@/utils/exportToCSV";
import { exportToXLSX } from "@/utils/exportToXLSX";

export default function PageSuratMasuk() {
  const [token, setToken] = useState(null);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState({ type: "", text: "" });

  const [state, setState] = useState("all");
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [lastPage, setLastPage] = useState(1);
  const [total, setTotal] = useState(0);

  const [showModal, setShowModal] = useState(false);
  const [editData, setEditData] = useState(null);

  const [stats, setStats] = useState(null);

  const [exportingXlsx, setExportingXlsx] = useState(false);
  const [exportingCsv, setExportingCsv] = useState(false);

  const loadStats = async () => {
    const res = await SuratMasukService.getStats();
    if (res.ok) setStats(res.data);
  };

  const loadData = async (
    stateValue = "all",
    searchValue = "",
    pageValue = 1,
    limitValue = 10
  ) => {
    setLoading(true);

    const res = await SuratMasukService.getAll(
      stateValue,
      searchValue,
      pageValue,
      limitValue
    );

    if (!res.ok) {
      setNotice({
        type: "danger",
        text: "Gagal memuat data surat masuk.",
      });
      setLoading(false);
      return;
    }

    const data = Array.isArray(res.data)
      ? res.data
      : res.data?.items || res.data?.data || [];

    setItems(data);
    setTotal(res.meta?.total || 0);
    setLastPage(res.meta?.lastPage || 1);
    setLoading(false);
  };

  useEffect(() => {
    const t = localStorage.getItem("authToken");
    if (t) {
      setToken(t);
      loadData("all", "", 1, limit);
      loadStats();
    }
  }, [limit]);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 400);
    return () => clearTimeout(handler);
  }, [search]);

  useEffect(() => {
    if (token) {
      loadData(state, debouncedSearch, page, limit);
    }
  }, [state, debouncedSearch, page, limit, token]);

  const handleAddNew = () => {
    setEditData(null);
    setShowModal(true);
  };

  const handleEdit = (id) => {
    const found =
      items.find((it) => it.id === id) ||
      items.find((it) => it.surat_masuk_id === id);
    if (found) {
      setEditData(found);
      setShowModal(true);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Yakin ingin menghapus surat ini?")) return;

    const res = await SuratMasukService.delete(id);

    if (!res.ok) {
      setNotice({ type: "danger", text: "Gagal menghapus surat." });
      return;
    }

    setNotice({ type: "success", text: "Surat berhasil dihapus." });
    loadData(state, debouncedSearch, page, limit);
  };

  const handleSubmit = async (formData) => {
    const res = editData
      ? await SuratMasukService.update(editData.id, formData)
      : await SuratMasukService.create(formData);

    if (!res.ok) {
      setNotice({ type: "danger", text: "Gagal menyimpan surat." });
      return;
    }

    setNotice({
      type: "success",
      text: editData
        ? "Surat berhasil diperbarui."
        : "Surat berhasil ditambahkan.",
    });

    setShowModal(false);
    setEditData(null);
    loadData(state, debouncedSearch, page, limit);
  };

  const handleExportXlsx = async () => {
    setExportingXlsx(true);
    const res = await SuratMasukService.export(state, debouncedSearch);

    if (!res.ok) {
      setNotice({
        type: "danger",
        text: "Gagal mengekspor data surat masuk (XLSX).",
      });
      setExportingXlsx(false);
      return;
    }

    const rows = Array.isArray(res.data) ? res.data : [];
    exportToXLSX("surat-masuk.xlsx", rows);
    setExportingXlsx(false);
  };

  const handleExportCsv = async () => {
    setExportingCsv(true);
    const res = await SuratMasukService.export(state, debouncedSearch);

    if (!res.ok) {
      setNotice({
        type: "danger",
        text: "Gagal mengekspor data surat masuk (CSV).",
      });
      setExportingCsv(false);
      return;
    }

    const rows = Array.isArray(res.data) ? res.data : [];

    const headers = [
      "No",
      "Nomor Agenda",
      "Tanggal Terima",
      "Nomor Surat",
      "Asal Surat",
      "Perihal",
      "Status Disposisi",
      "Unit Tujuan",
    ];

    const csvRows = rows.map((r) => [
      r.no ?? "",
      r.nomor_agenda ?? "",
      r.tanggal_terima ?? "",
      r.nomor_surat ?? "",
      r.asal_surat ?? "",
      (r.perihal || "").replace(/[\r\n]+/g, " "),
      r.status_disposisi ?? "",
      r.unit_tujuan ?? "",
    ]);

    exportToCSV("surat-masuk.csv", headers, csvRows);
    setExportingCsv(false);
  };

  return (
    <div className="p-3">
      <SuratMasukStats stats={stats} />

      <SuratMasukQueueTable
        items={items}
        loading={loading}
        notice={{
          ...notice,
          onClose: () => setNotice({ type: "", text: "" }),
        }}
        state={state}
        setState={setState}
        search={search}
        setSearch={setSearch}
        handleAddNew={handleAddNew}
        handleEdit={handleEdit}
        handleDelete={handleDelete}
        handleSubmit={handleSubmit}
        showModal={showModal}
        setShowModal={setShowModal}
        editData={editData}
        setEditData={setEditData}
        page={page}
        setPage={setPage}
        limit={limit}
        lastPage={lastPage}
        total={total}
        onExportXlsx={handleExportXlsx}
        onExportCsv={handleExportCsv}
        exportingXlsx={exportingXlsx}
        exportingCsv={exportingCsv}
      />
    </div>
  );
}

