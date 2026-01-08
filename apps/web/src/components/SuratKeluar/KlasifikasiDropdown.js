//D:\surat-menyurat-monorepo\apps\web\src\components\SuratKeluar\KlasifikasiDropdown.js
import { useEffect, useRef } from "react";
import Select from "react-select";
import useKlasifikasiDropdown from "@/hooks/useKlasifikasiDropdown";

export default function KlasifikasiDropdown({ token, show, defaultId, onChange }) {
  const {
    ready,
    level1,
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

  const lastAutoIdRef = useRef(null);
  const lastSentIdRef = useRef(undefined);

  useEffect(() => {
    if (!show) {
      lastAutoIdRef.current = null;
      lastSentIdRef.current = undefined;
      return;
    }
    reset();
    lastAutoIdRef.current = null;
    lastSentIdRef.current = undefined;
  }, [show, reset]);

  const findPathById = (nodes, targetId, path = []) => {
    for (const node of nodes || []) {
      const nextPath = [...path, node];
      if (node.id === targetId) return nextPath;
      if (node.children?.length) {
        const found = findPathById(node.children, targetId, nextPath);
        if (found) return found;
      }
    }
    return null;
  };

  useEffect(() => {
    if (!show || !defaultId || !ready) return;
    if (lastAutoIdRef.current === defaultId) return;

    const path = findPathById(level1, defaultId);
    if (!path) return;

    const [l1, l2, l3, l4] = path;

    if (l1) selectLevel1(l1);
    if (l2) selectLevel2(l2);
    if (l3) selectLevel3(l3);
    if (l4) selectLevel4(l4);

    lastAutoIdRef.current = defaultId;
  }, [show, defaultId, ready, level1, selectLevel1, selectLevel2, selectLevel3, selectLevel4]);

  useEffect(() => {
    if (!show) return;

    const selected = selected4 || selected3 || selected2 || selected1;
    const nextId = selected?.id;

    if (nextId == null) return;
    if (lastSentIdRef.current === nextId) return;

    lastSentIdRef.current = nextId;
    onChange(nextId);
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
        options={(selected1?.children || []).map(mapOption)}
        value={selected2 ? mapOption(selected2) : null}
        onChange={(opt) => selectLevel2(opt?.data ?? null)}
        isDisabled={!selected1}
        placeholder="Level 2"
      />
      <Select
        options={(selected2?.children || []).map(mapOption)}
        value={selected3 ? mapOption(selected3) : null}
        onChange={(opt) => selectLevel3(opt?.data ?? null)}
        isDisabled={!selected2}
        placeholder="Level 3"
      />
      <Select
        options={(selected3?.children || []).map(mapOption)}
        value={selected4 ? mapOption(selected4) : null}
        onChange={(opt) => selectLevel4(opt?.data ?? null)}
        isDisabled={!selected3}
        placeholder="Level 4"
      />
    </>
  );
}
