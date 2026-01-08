// components/MasterData/SifatSuratTable/index.js
"use client";

import { useEffect, useState } from "react";
import { Card, Table, Badge } from "react-bootstrap";
import SifatSuratModal from "../SifatSuratModal";

export default function SifatSuratTable() {
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editData, setEditData] = useState(null);

  const fetchData = async () => {
    setLoading(true);
    setError("");

    try {
      const res = await fetch(`/api/sifat-surat?search=${encodeURIComponent(search)}`, {
        cache: "no-store",
      });
      const json = await res.json();
      if (json.success) {
        setItems(json.data);
      } else {
        setError("Gagal memuat data");
      }
    } catch (err) {
      console.error(err);
      setError("Terjadi kesalahan saat mengambil data");
    }

    setLoading(false);
  };

  useEffect(() => {
    fetchData();
  }, [search]);

  const handleDelete = async (id) => {
    if (!confirm("Nonaktifkan sifat surat ini?")) return;

    try {
      const res = await fetch(`/api/sifat-surat/${id}`, {
        method: "DELETE",
      });
      const json = await res.json();
      if (json.success) {
        fetchData();
      } else {
        alert("Gagal menghapus data");
      }
    } catch (err) {
      console.error(err);
      alert("Gagal menghapus data");
    }
  };

  const handleSubmit = async (data) => {
    const method = editData ? "PUT" : "POST";
    const url = editData ? `/api/sifat-surat/${editData.id}` : "/api/sifat-surat";

    try {
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = await res.json();
      if (!json.success) {
        alert(json.message || "Gagal menyimpan data");
        return;
      }
      setShowModal(false);
      setEditData(null);
      fetchData();
    } catch (err) {
      console.error(err);
      alert("Gagal menyimpan data");
    }
  };

  return (
    <>
      <Card className="bg-white border-0 rounded-3 mb-4">
        <Card.Body className="p-0">
          <div className="p-4 d-flex justify-content-between align-items-center flex-wrap gap-3">
            <div>
              <h3 className="mb-1">Sifat / Derajat Surat</h3>
              <small className="text-muted">
                Master data derajat urgensi dan kerahasiaan surat.
              </small>
            </div>

            <button
              className="btn btn-primary d-flex align-items-center gap-2 lh-1 px-3 py-2"
              onClick={() => {
                setEditData(null);
                setShowModal(true);
              }}
            >
              <span className="material-symbols-outlined fs-18">add</span>
              Tambah Sifat Surat
            </button>
          </div>

          <div className="px-4 pb-3" style={{ maxWidth: "320px" }}>
            <div className="input-group">
              <input
                type="text"
                className="form-control"
                placeholder="Cari kode / nama / deskripsi..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <span className="input-group-text">
                <span className="material-symbols-outlined">search</span>
              </span>
            </div>
          </div>

          <div className="default-table-area style-two all-projects">
            <div className="table-responsive">
              {loading ? (
                <p className="text-center py-3 mb-0">Memuat data...</p>
              ) : error ? (
                <p className="text-center text-danger py-3 mb-0">{error}</p>
              ) : items.length === 0 ? (
                <p className="text-center py-3 mb-0">Belum ada data</p>
              ) : (
                <Table className="align-middle">
                  <thead>
                    <tr>
                      <th style={{ width: "80px" }}>Kode</th>
                      <th>Nama</th>
                      <th style={{ width: "120px" }}>Urgensi</th>
                      <th style={{ width: "140px" }}>Kerahasiaan</th>
                      <th style={{ width: "80px" }}>Urutan</th>
                      <th style={{ width: "100px" }}>Status</th>
                      <th style={{ width: "80px" }}>Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.map((item) => (
                      <tr key={item.id}>
                        <td>{item.code}</td>
                        <td>{item.name}</td>
                        <td>
                          {item.is_urgent ? (
                            <Badge bg="danger">Urgent</Badge>
                          ) : (
                            <Badge bg="secondary">Biasa</Badge>
                          )}
                        </td>
                        <td>
                          {item.is_confidential ? (
                            <Badge bg="warning" text="dark">
                              Rahasia
                            </Badge>
                          ) : (
                            <Badge bg="secondary">Terbuka</Badge>
                          )}
                        </td>
                        <td>{item.sort_order}</td>
                        <td>
                          {item.is_active ? (
                            <Badge bg="success">Aktif</Badge>
                          ) : (
                            <Badge bg="secondary">Nonaktif</Badge>
                          )}
                        </td>
                        <td>
                          <div className="d-flex align-items-center gap-1">
                            <button
                              className="ps-0 border-0 bg-transparent lh-1"
                              onClick={() => {
                                setEditData(item);
                                setShowModal(true);
                              }}
                            >
                              <span className="material-symbols-outlined fs-16 text-body">
                                edit
                              </span>
                            </button>
                            <button
                              className="ps-0 border-0 bg-transparent lh-1"
                              onClick={() => handleDelete(item.id)}
                            >
                              <span className="material-symbols-outlined fs-16 text-danger">
                                delete
                              </span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              )}
            </div>
          </div>
        </Card.Body>
      </Card>

      <SifatSuratModal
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
