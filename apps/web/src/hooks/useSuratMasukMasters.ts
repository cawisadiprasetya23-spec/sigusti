"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/utils/apiClient";

export type Option = { label: string; value: number };

const normalize = (json: any) => (Array.isArray(json?.data) ? json.data : Array.isArray(json) ? json : []);

const toOptions = (rows: any[]): Option[] =>
  rows.map((x) => ({
    value: Number(x.id),
    label: String(x.name ?? x.code ?? x.id),
  }));

let cache: { jenis: Option[]; media: Option[]; sifat: Option[]; unit: Option[] } | null = null;

export function useSuratMasukMasters(show: boolean) {
  const [loadingMasters, setLoadingMasters] = useState(false);
  const [errorMasters, setErrorMasters] = useState<string | null>(null);

  const [jenisOptions, setJenisOptions] = useState<Option[]>([]);
  const [mediaOptions, setMediaOptions] = useState<Option[]>([]);
  const [sifatOptions, setSifatOptions] = useState<Option[]>([]);
  const [unitOptions, setUnitOptions] = useState<Option[]>([]);

  useEffect(() => {
    if (!show) return;

    if (cache) {
      setJenisOptions(cache.jenis);
      setMediaOptions(cache.media);
      setSifatOptions(cache.sifat);
      setUnitOptions(cache.unit);
      return;
    }

    const controller = new AbortController();

    (async () => {
      try {
        setLoadingMasters(true);
        setErrorMasters(null);

        const [jenisRaw, mediaRaw, sifatRaw, unitRaw] = await Promise.all([
          apiFetch<any>("/api/jenis-surat", {}, { signal: controller.signal }),
          apiFetch<any>("/api/media-surat", {}, { signal: controller.signal }),
          apiFetch<any>("/api/sifat-surat", {}, { signal: controller.signal }),
          apiFetch<any>("/api/units", {}, { signal: controller.signal }), // FIX: /api/units
        ]);

        const jenis = toOptions(normalize(jenisRaw));
        const media = toOptions(normalize(mediaRaw));
        const sifat = toOptions(normalize(sifatRaw));
        const unit = toOptions(normalize(unitRaw));

        cache = { jenis, media, sifat, unit };

        setJenisOptions(jenis);
        setMediaOptions(media);
        setSifatOptions(sifat);
        setUnitOptions(unit);
      } catch (e: any) {
        if (e?.name === "AbortError") return;
        setErrorMasters(e?.message || "Gagal memuat master data.");
      } finally {
        setLoadingMasters(false);
      }
    })();

    return () => controller.abort();
  }, [show]);

  return { loadingMasters, errorMasters, jenisOptions, mediaOptions, sifatOptions, unitOptions };
}