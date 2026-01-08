import { useEffect, useRef } from "react";
import Select from "react-select";
import useKlasifikasiDropdown from "@/hooks/useKlasifikasiDropdown";

export default function KlasifikasiDropdown({ token, show, defaultCode, onChange }) {
  const {
    ready,
    level1,
    level2,
    level3,
    level4,
    selected1,
    selected2,
    selected3,
    selected4,
    selectLevel1,
    selectLevel2,
    selectLevel3,
    selectLevel4,
    reset,
  } = useKlasifikasiDropdown({ token, show });

  // Cegah auto-select jalan berulang untuk code yang sama
  const lastAutoCodeRef = useRef(null);

  // Cegah spam onChange (biar tidak infinite loop ke parent)
  const lastSentIdRef = useRef(undefined);

  // Reset pilihan setiap kali modal dibuka / ganti target edit (defaultCode berubah)
  useEffect(() => {
    if (!show) {
      lastAutoCodeRef.current = null;
      lastSentIdRef.current = undefined;
      return;
    }

    reset();
    lastAutoCodeRef.current = null;
    lastSentIdRef.current = undefined;
  }, [show, defaultCode, reset]);

  // Auto-select saat edit (setelah tree siap)
  useEffect(() => {
    if (!show || !defaultCode || !ready) return;

    if (lastAutoCodeRef.current === defaultCode) return;

    const parts = String(defaultCode).split(".").filter(Boolean);
    if (!parts.length) return;

    // L1: "800"
    const code1 = parts[0];
    const l1 = level1.find((x) => x.code === code1);
    if (!l1) return;
    selectLevel1(l1);

    // L2: "800.1"
    if (parts.length >= 2) {
      const code2 = `${parts[0]}.${parts[1]}`;
      const l2 = (l1.children || []).find((x) => x.code === code2);
      if (!l2) {
        lastAutoCodeRef.current = defaultCode;
        return;
      }
      selectLevel2(l2);

      // L3: "800.1.10"
      if (parts.length >= 3) {
        const code3 = `${parts[0]}.${parts[1]}.${parts[2]}`;
        const l3 = (l2.children || []).find((x) => x.code === code3);
        if (!l3) {
          lastAutoCodeRef.current = defaultCode;
          return;
        }
        selectLevel3(l3);

        // L4: "800.1.10.1"
        if (parts.length >= 4) {
          const l4 = (l3.children || []).find((x) => x.code === defaultCode);
          if (l4) selectLevel4(l4);
        }
      }
    }

    lastAutoCodeRef.current = defaultCode;
  }, [
    show,
    defaultCode,
    ready,
    level1,
    selectLevel1,
    selectLevel2,
    selectLevel3,
    selectLevel4,
  ]);

  // Kirim klasifikasi_id ke parent hanya jika berubah (hindari maximum update depth)
  useEffect(() => {
    if (!show) return;

    const selected = selected4 || selected3 || selected2 || selected1;
    const nextId = selected?.id;

    // jangan kirim null otomatis (awal render / sedang reset)
    if (nextId == null) return;

    // jangan kirim kalau sama seperti sebelumnya
    if (lastSentIdRef.current === nextId) return;

    lastSentIdRef.current = nextId;
    onChange(nextId);

    // Sengaja tidak menaruh onChange di dependency karena onChange dari parent
    // sering inline sehingga berubah tiap render dan bikin effect terpanggil terus.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [show, selected1, selected2, selected3, selected4]);

  const mapOption = (item) => ({
    value: item.code,
    label: `${item.code} - ${item.title}`,
    data: item,
  });

  return (
    <>
      <Select
        options={level1.map(mapOption)}
        value={selected1 ? mapOption(selected1) : null}
        onChange={(opt) => selectLevel1(opt?.data ?? null)}
        placeholder="Level 1"
      />
      <Select
        options={level2.map(mapOption)}
        value={selected2 ? mapOption(selected2) : null}
        onChange={(opt) => selectLevel2(opt?.data ?? null)}
        isDisabled={!selected1}
        placeholder="Level 2"
      />
      <Select
        options={level3.map(mapOption)}
        value={selected3 ? mapOption(selected3) : null}
        onChange={(opt) => selectLevel3(opt?.data ?? null)}
        isDisabled={!selected2}
        placeholder="Level 3"
      />
      <Select
        options={level4.map(mapOption)}
        value={selected4 ? mapOption(selected4) : null}
        onChange={(opt) => selectLevel4(opt?.data ?? null)}
        isDisabled={!selected3}
        placeholder="Level 4"
      />
    </>
  );
}