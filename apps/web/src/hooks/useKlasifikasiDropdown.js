import { useEffect, useState, useCallback } from "react";

export default function useKlasifikasiDropdown({ token, show }) {
  const [level1, setLevel1] = useState([]);
  const [level2, setLevel2] = useState([]);
  const [level3, setLevel3] = useState([]);
  const [level4, setLevel4] = useState([]);

  const [selected1, setSelected1] = useState(null);
  const [selected2, setSelected2] = useState(null);
  const [selected3, setSelected3] = useState(null);
  const [selected4, setSelected4] = useState(null);

  const [loading, setLoading] = useState(false);
  const [ready, setReady] = useState(false);

  const reset = useCallback(() => {
    setSelected1(null);
    setSelected2(null);
    setSelected3(null);
    setSelected4(null);
  }, []);

  // Fetch tree saat modal dibuka
  useEffect(() => {
    if (!token || !show) return;

    setLoading(true);
    setReady(false);

    fetch("http://localhost:5000/api/surat-classifications/tree", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((json) => {
        setLevel1(json.data || []);
        setLoading(false);
        setReady(true);
      })
      .catch((err) => {
        console.error("TREE ERROR:", err);
        setLoading(false);
      });
  }, [token, show]);

  // Level 1 → Level 2
  useEffect(() => {
    if (!selected1) {
      setLevel2([]);
      setSelected2(null);
      return;
    }
    setLevel2(selected1.children || []);
  }, [selected1]);

  // Level 2 → Level 3
  useEffect(() => {
    if (!selected2) {
      setLevel3([]);
      setSelected3(null);
      return;
    }
    setLevel3(selected2.children || []);
  }, [selected2]);

  // Level 3 → Level 4
  useEffect(() => {
    if (!selected3) {
      setLevel4([]);
      setSelected4(null);
      return;
    }
    setLevel4(selected3.children || []);
  }, [selected3]);

  const getSelectedCode = () => {
    if (selected4) return selected4.code;
    if (selected3) return selected3.code;
    if (selected2) return selected2.code;
    if (selected1) return selected1.code;
    return null;
  };

  const selectLevel1 = (node) => setSelected1(node);
  const selectLevel2 = (node) => setSelected2(node);
  const selectLevel3 = (node) => setSelected3(node);
  const selectLevel4 = (node) => setSelected4(node);

  return {
    loading,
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
    getSelectedCode,
    reset,
  };
}