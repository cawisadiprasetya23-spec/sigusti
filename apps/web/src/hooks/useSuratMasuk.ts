// apps/web/src/hooks/useSuratMasuk.ts
"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import {
  SuratMasuk,
  SuratMasukExportRow,
  SuratMasukService,
  SuratMasukStats,
} from "@/lib/services/SuratMasukService";
import { exportToCSV } from "@/utils/exportToCSV";
import { exportToXLSX } from "@/utils/exportToXLSX";
import { SuratMasukFormValues } from "@/components/SuratMasuk/SuratMasukFormSchema";

interface NoticeState {
  type: "" | "success" | "danger" | "warning" | "info";
  text: string;
}

export function useSuratMasuk() {
  const { data: session, status } = useSession();

  const [items, setItems] = useState<SuratMasuk[]>([]);
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState<NoticeState>({ type: "", text: "" });

  const [state, setState] = useState<string>("all");
  const [search, setSearch] = useState<string>("");
  const [debouncedSearch, setDebouncedSearch] = useState<string>("");

  const [page, setPage] = useState<number>(1);
  const [limit] = useState<number>(10);
  const [lastPage, setLastPage] = useState<number>(1);
  const [total, setTotal] = useState<number>(0);

  const [showModal, setShowModal] = useState(false);
  const [editData, setEditData] = useState<SuratMasuk | null>(null);

  const [stats, setStats] = useState<SuratMasukStats | null>(null);

  const [startDate, setStartDate] = useState<string>("");
  const [endDate, setEndDate] = useState<string>("");

  const [exportingXlsx, setExportingXlsx] = useState(false);
  const [exportingCsv, setExportingCsv] = useState(false);

  const hasToken =
    status === "authenticated" && !!session?.backendToken;

  console.log("useSuratMasuk SESSION:", {
    status,
    token: session?.backendToken,
  });

  const loadStats = async () => {
    if (!hasToken) return;

    const res = await SuratMasukService.getStats();

    if (res.ok) {
      setStats(res.data);
    } else {
      setNotice({
        type: "danger",
        text: "Gagal memuat statistik surat masuk.",
      });
    }
  };

  const loadData = async (
    stateValue: string,
    searchValue: string,
    pageValue: number,
    limitValue: number
  ) => {
    if (!hasToken) return;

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
      : (res.data as any)?.items || [];

    const meta = (res.data as any)?.meta || res.meta || {};

    setItems(data);
    setTotal(meta.total || data.length || 0);
    setLastPage(meta.lastPage || 1);
    setLoading(false);
  };

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 400);
    return () => clearTimeout(handler);
  }, [search]);

  useEffect(() => {
    if (!hasToken) return;

    loadData(state, debouncedSearch, page, limit);
    loadStats();
  }, [state, debouncedSearch, page, limit, hasToken]);

  const handleAddNew = () => {
    setEditData(null);
    setShowModal(true);
  };

  const handleEdit = (id: number | string) => {
    const found =
      items.find((it) => it.id === id) ||
      items.find((it: any) => it.surat_masuk_id === id);

    if (found) {
      setEditData(found);
      setShowModal(true);
    }
  };

  const handleDelete = async (id: number | string) => {
    if (!hasToken) return;
    if (!confirm("Yakin ingin menghapus surat ini?")) return;

    const res = await SuratMasukService.delete(id);

    if (!res.ok) {
      setNotice({ type: "danger", text: "Gagal menghapus surat." });
      return;
    }

    setNotice({ type: "success", text: "Surat berhasil dihapus." });
    loadData(state, debouncedSearch, page, limit);
  };

  const handleSubmit = async (formData: SuratMasukFormValues) => {
    if (!hasToken) return;

    const payload = { ...formData };

    const res = editData
      ? await SuratMasukService.update(editData.id, payload)
      : await SuratMasukService.create(payload);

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
    if (!hasToken) return;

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

    const rows: SuratMasukExportRow[] = Array.isArray(res.data)
      ? res.data
      : [];

    exportToXLSX("surat-masuk.xlsx", rows as any);
    setExportingXlsx(false);
  };

  const handleExportCsv = async () => {
    if (!hasToken) return;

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

    const rows: SuratMasukExportRow[] = Array.isArray(res.data)
      ? res.data
      : [];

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

  const clearNotice = () => setNotice({ type: "", text: "" });

  return {
    items,
    loading,
    notice,
    clearNotice,
    state,
    setState,
    search,
    setSearch,
    page,
    setPage,
    limit,
    lastPage,
    total,
    showModal,
    setShowModal,
    editData,
    setEditData,
    stats,

    startDate,
    endDate,
    setStartDate,
    setEndDate,

    handleAddNew,
    handleEdit,
    handleDelete,
    handleSubmit,
    handleExportXlsx,
    handleExportCsv,
    exportingXlsx,
    exportingCsv,
  };
}

