"use client";

import { useEffect, useMemo, useState, useCallback } from "react";
import { apiFetch } from "@/utils/apiClient";

export type KlasifikasiNode = {
  id: number;
  code: string;
  title: string;
  parent_code?: string | null;
  children?: KlasifikasiNode[];
};

let cachedTree: KlasifikasiNode[] | null = null;

export default function useKlasifikasiDropdown({ show }: { show: boolean }) {
  const [level1, setLevel1] = useState<KlasifikasiNode[]>([]);
  const [selected1, setSelected1] = useState<KlasifikasiNode | null>(null);
  const [selected2, setSelected2] = useState<KlasifikasiNode | null>(null);
  const [selected3, setSelected3] = useState<KlasifikasiNode | null>(null);
  const [selected4, setSelected4] = useState<KlasifikasiNode | null>(null);

  const [loading, setLoading] = useState(false);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const reset = useCallback(() => {
    setSelected1(null);
    setSelected2(null);
    setSelected3(null);
    setSelected4(null);
  }, []);

  const level2 = useMemo(() => selected1?.children ?? [], [selected1]);
  const level3 = useMemo(() => selected2?.children ?? [], [selected2]);
  const level4 = useMemo(() => selected3?.children ?? [], [selected3]);

  useEffect(() => {
    if (!show) return;

    if (cachedTree) {
      setLevel1(cachedTree);
      setReady(true);
      setError(null);
      return;
    }

    const controller = new AbortController();

    (async () => {
      try {
        setLoading(true);
        setReady(false);
        setError(null);

        // FIX endpoint sesuai server mount + router.get("/tree")
        const raw = await apiFetch<any>("/api/surat-classifications/tree", {}, { signal: controller.signal });
        const tree: KlasifikasiNode[] = Array.isArray(raw?.data) ? raw.data : [];

        cachedTree = tree;
        setLevel1(tree);
        setReady(true);
      } catch (e: any) {
        if (e?.name === "AbortError") return;
        setError(e?.message || "Gagal memuat klasifikasi.");
        setReady(false);
      } finally {
        setLoading(false);
      }
    })();

    return () => controller.abort();
  }, [show]);

  return {
    loading,
    ready,
    error,
    level1,
    level2,
    level3,
    level4,
    selected1,
    selected2,
    selected3,
    selected4,
    selectLevel1: setSelected1,
    selectLevel2: setSelected2,
    selectLevel3: setSelected3,
    selectLevel4: setSelected4,
    reset,
  };
}