"use client";

import { useState, useEffect, useMemo } from "react";
import { useSession } from "next-auth/react";
import { Card, Table } from "react-bootstrap";
import SuratClassificationModal from "../SuratClassificationModal";

export default function SuratClassificationTable() {
  const { data: session } = useSession();
  const token = session?.backendToken;

  const [allItems, setAllItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [showModal, setShowModal] = useState(false);
  const [editData, setEditData] = useState(null);
  const [search, setSearch] = useState("");

  const [expanded, setExpanded] = useState({});
  const [hoveredCode, setHoveredCode] = useState(null);

  // ============================
  // FETCH SEMUA DATA (TANPA SEARCH)
  // ============================
  const fetchData = async () => {
    if (!token) return;

    setLoading(true);
    setError("");

    try {
      const res = await fetch(
        `http://localhost:5000/api/surat-classifications?limit=9999`,
        {
          headers: { Authorization: `Bearer ${token}` },
          cache: "no-store",
        }
      );

      if (!res.ok) throw new Error(`HTTP ${res.status}`);

      const json = await res.json();
      if (json.success) {
        setAllItems(json.data);
      } else {
        setError("Gagal memuat data klasifikasi surat");
      }
    } catch (err) {
      console.error("GAGAL FETCH:", err);
      setError("Terjadi kesalahan saat mengambil data");
    }

    setLoading(false);
  };

  useEffect(() => {
    if (token) fetchData();
  }, [token]);

  // ============================
  // BUILD TREE
  // ============================
  const buildTree = (list) => {
    const map = {};
    const roots = [];

    list.forEach((item) => {
      map[item.code] = { ...item, children: [] };
    });

    list.forEach((item) => {
      if (item.parent_code) {
        if (map[item.parent_code]) {
          map[item.parent_code].children.push(map[item.code]);
        }
      } else {
        roots.push(map[item.code]);
      }
    });

    return roots;
  };

  // ============================
  // FLATTEN TREE
  // ============================
  const flattenTree = (nodes) => {
    let result = [];

    nodes.forEach((node) => {
      result.push(node);
      if (node.children.length > 0) {
        result = result.concat(flattenTree(node.children));
      }
    });

    return result;
  };

  // ============================
  // MEMO: TREE & FLAT LIST (FULL)
  // ============================
  const { tree, flatList } = useMemo(() => {
    const t = buildTree(allItems);
    const f = flattenTree(t);
    return { tree: t, flatList: f };
  }, [allItems]);

  // ============================
  // FILTER + INCLUDE PARENTS (SEARCH)
  // ============================
  const filteredFlatList = useMemo(() => {
    if (!search) return flatList;

    const lower = search.toLowerCase();
    const mapByCode = new Map(flatList.map((item) => [item.code, item]));

    const matched = flatList.filter((item) => {
      const inCode = item.code.toLowerCase().includes(lower);
      const inTitle = item.title.toLowerCase().includes(lower);
      const inDesc = (item.description || "").toLowerCase().includes(lower);
      return inCode || inTitle || inDesc;
    });

    const resultMap = new Map();

    matched.forEach((item) => {
      resultMap.set(item.code, item);

      let current = item;
      while (current && current.parent_code) {
        const parent = mapByCode.get(current.parent_code);
        if (parent && !resultMap.has(parent.code)) {
          resultMap.set(parent.code, parent);
        }
        current = parent;
      }
    });

    return flatList.filter((item) => resultMap.has(item.code));
  }, [flatList, search]);

  // ============================
  // TREE DARI FILTERED LIST
  // ============================
  const filteredTree = useMemo(() => {
    return buildTree(filteredFlatList);
  }, [filteredFlatList]);

  // ============================
  // AUTO‑EXPAND SAAT SEARCH
  // ============================
  useEffect(() => {
    if (!search) return;

    const lower = search.toLowerCase();
    const mapByCode = new Map(flatList.map((item) => [item.code, item]));
    const parentsToExpand = {};

    filteredFlatList.forEach((item) => {
      const inCode = item.code.toLowerCase().includes(lower);
      const inTitle = item.title.toLowerCase().includes(lower);
      const inDesc = (item.description || "").toLowerCase().includes(lower);

      if (inCode || inTitle || inDesc) {
        let current = item;
        while (current && current.parent_code) {
          parentsToExpand[current.parent_code] = true;
          current = mapByCode.get(current.parent_code);
        }
      }
    });

    setExpanded((prev) => ({ ...prev, ...parentsToExpand }));
  }, [search, flatList, filteredFlatList]);

  // ============================
  // EXPAND/COLLAPSE
  // ============================
  const toggleExpand = (code) => {
    setExpanded((prev) => ({
      ...prev,
      [code]: !prev[code],
    }));
  };

  // ============================
  // SUBMIT TAMBAH / EDIT
  // ============================
  const handleSubmit = async (data) => {
    const method = editData ? "PUT" : "POST";
    const url = editData
      ? `http://localhost:5000/api/surat-classifications/${editData.id}`
      : "http://localhost:5000/api/surat-classifications";

    try {
      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(data),
      });

      if (!res.ok) throw new Error(`HTTP ${res.status}`);

      setShowModal(false);
      setEditData(null);
      fetchData();
    } catch (err) {
      console.error("GAGAL SIMPAN:", err);
      alert("Gagal menyimpan data");
    }
  };

  // ============================
  // DELETE
  // ============================
  const handleDelete = async (id) => {
    if (!confirm("Hapus klasifikasi surat ini?")) return;

    try {
      const res = await fetch(
        `http://localhost:5000/api/surat-classifications/${id}`,
        {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (!res.ok) throw new Error(`HTTP ${res.status}`);

      fetchData();
    } catch (err) {
      console.error("GAGAL HAPUS:", err);
      alert("Gagal menghapus data");
    }
  };

  // ============================
  // RENDER TREE + HIGHLIGHT PARENT
  // ============================
  const renderTreeRows = (nodes, indent = 0) => {
    return nodes.flatMap((node) => {
      const hasChildren = node.children.length > 0;
      const isOpen = expanded[node.code];

      const isParentOfHovered =
        hoveredCode &&
        hoveredCode !== node.code &&
        hoveredCode.startsWith(node.code);

      const row = (
        <tr
          key={node.id}
          onMouseEnter={() => setHoveredCode(node.code)}
          onMouseLeave={() => setHoveredCode(null)}
          style={{
            borderLeft: isParentOfHovered
              ? "3px solid #0d6efd"
              : "3px solid transparent",
            transition: "border-left 0.2s ease",
          }}
        >
          <td>{node.code}</td>

          <td style={{ paddingLeft: `${indent * 20}px` }}>
            {hasChildren && (
              <span
                onClick={() => toggleExpand(node.code)}
                style={{
                  cursor: "pointer",
                  marginRight: "6px",
                  userSelect: "none",
                }}
              >
                {isOpen ? "▾" : "▸"}
              </span>
            )}
            {node.title}
          </td>

          <td>{node.level}</td>
          <td>{node.parent_code ?? "-"}</td>

          <td>
            <div className="d-flex align-items-center gap-1">
              <button
                className="ps-0 border-0 bg-transparent lh-1"
                onClick={() => {
                  setEditData(node);
                  setShowModal(true);
                }}
              >
                <span className="material-symbols-outlined fs-16 text-body">
                  edit
                </span>
              </button>

              <button
                className="ps-0 border-0 bg-transparent lh-1"
                onClick={() => handleDelete(node.id)}
              >
                <span className="material-symbols-outlined fs-16 text-danger">
                  delete
                </span>
              </button>
            </div>
          </td>
        </tr>
      );

      const children =
        hasChildren && isOpen
          ? renderTreeRows(node.children, indent + 1)
          : [];

      return [row, ...children];
    });
  };

  return (
    <>
      <Card className="bg-white border-0 rounded-3 mb-4">
        <Card.Body className="p-0">
          {/* HEADER */}
          <div className="p-4">
            <div className="d-flex justify-content-between align-items-center flex-wrap gap-3">
              <h3 className="mb-0">Klasifikasi Surat</h3>

              <button
                className="btn btn-primary d-flex align-items-center gap-2 lh-1 px-3 py-2"
                onClick={() => {
                  setEditData(null);
                  setShowModal(true);
                }}
              >
                <span className="material-symbols-outlined fs-18">add</span>
                Tambah Klasifikasi
              </button>
            </div>

            {/* SEARCH */}
            <div className="mt-3" style={{ maxWidth: "300px" }}>
              <div className="input-group">
                <input
                  type="text"
                  className="form-control"
                  placeholder="Cari kode / judul / deskripsi..."
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                  }}
                />
                <span className="input-group-text">
                  <span className="material-symbols-outlined">search</span>
                </span>
              </div>
            </div>
          </div>

          {/* TABLE */}
          <div className="default-table-area style-two all-projects">
            <div className="table-responsive">
              {loading ? (
                <p className="text-center py-3">Memuat data...</p>
              ) : error ? (
                <p className="text-center text-danger py-3">{error}</p>
              ) : filteredFlatList.length === 0 ? (
                <p className="text-center py-3">Belum ada data</p>
              ) : (
                <Table className="align-middle">
                  <thead>
                    <tr>
                      <th style={{ width: "30px" }}>Kode</th>
                      <th style={{ width: "250px" }}>Judul</th>
                      <th style={{ width: "50px" }}>Level</th>
                      <th style={{ width: "50px" }}>Induk</th>
                      <th style={{ width: "50px" }}>Aksi</th>
                    </tr>
                  </thead>

                  <tbody>{renderTreeRows(filteredTree)}</tbody>
                </Table>
              )}
            </div>
          </div>
        </Card.Body>
      </Card>

      {/* MODAL */}
      <SuratClassificationModal
        show={showModal}
        onClose={() => {
          setShowModal(false);
          setEditData(null);
        }}
        onSubmit={handleSubmit}
        defaultValue={editData}
      />
    </>
  );
}
