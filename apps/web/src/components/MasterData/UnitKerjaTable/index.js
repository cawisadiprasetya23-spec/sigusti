//D:\surat-menyurat-monorepo\apps\web\src\components\MasterData\UnitKerjaTable\index.js
"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { Card, Table, Button } from "react-bootstrap";
import UnitModal from "../UnitKerjaModal";

export default function UnitKerjaTable() {
  const { data: session } = useSession();
  const token = session?.backendToken;

  const [units, setUnits] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editData, setEditData] = useState(null);
  const [error, setError] = useState("");

  // ============================
  // FETCH DATA UNIT KERJA
  // ============================
  const fetchUnits = async () => {
    if (!token) return;

    setLoading(true);
    setError("");

    try {
      const res = await fetch("http://localhost:5000/api/units", {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }

      const json = await res.json();
      console.log("UNIT RESPONSE:", json);

      if (json.success) {
        setUnits(json.data);
      } else {
        setError("Gagal memuat data unit kerja");
      }
    } catch (err) {
      console.error("GAGAL FETCH UNIT:", err);
      setError("Terjadi kesalahan saat mengambil data");
    }

    setLoading(false);
  };

  // ============================
  // LOAD DATA SAAT TOKEN SIAP
  // ============================
  useEffect(() => {
    if (token) {
      fetchUnits();
    }
  }, [token]);

  // ============================
  // SUBMIT TAMBAH / EDIT
  // ============================
  const handleSubmit = async (data) => {
    const method = editData ? "PUT" : "POST";
    const url = editData
      ? `http://localhost:5000/api/units/${editData.id}`
      : "http://localhost:5000/api/units";

    try {
      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(data),
      });

      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }

      setShowModal(false);
      setEditData(null);
      fetchUnits();
    } catch (err) {
      console.error("GAGAL SIMPAN UNIT:", err);
      alert("Gagal menyimpan data unit kerja");
    }
  };

  // ============================
  // HAPUS UNIT
  // ============================
  const handleDelete = async (id) => {
    if (!confirm("Hapus unit kerja ini?")) return;

    try {
      const res = await fetch(`http://localhost:5000/api/units/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }

      fetchUnits();
    } catch (err) {
      console.error("GAGAL HAPUS UNIT:", err);
      alert("Gagal menghapus unit kerja");
    }
  };

  // ============================
  // RENDER
  // ============================
  return (
    <>
      <Card className="bg-white border-0 rounded-3 mb-4">
        <Card.Body className="p-0">

          {/* HEADER */}
          <div className="p-4">
            <div className="d-flex justify-content-between align-items-center flex-wrap gap-3">
              <h3 className="mb-0">Daftar Unit Kerja</h3>

              <button
                className="btn btn-primary d-flex align-items-center gap-2 lh-1 px-3 py-2"
                onClick={() => {
                  setEditData(null);
                  setShowModal(true);
                }}
              >
                <span className="material-symbols-outlined fs-18">add</span>
                Tambah Unit
              </button>

            </div>
          </div>

          {/* TABLE WRAPPER SESUAI TREZO */}
          <div className="default-table-area style-two all-projects">
            <div className="table-responsive">

              {loading ? (
                <p className="text-center py-3">Memuat data...</p>
              ) : error ? (
                <p className="text-center text-danger py-3">{error}</p>
              ) : units.length === 0 ? (
                <p className="text-center py-3">Belum ada data unit kerja</p>
              ) : (
                <Table className="align-middle">
                  <thead>
                    <tr>
                      <th scope="col">ID</th>
                      <th scope="col">Nama Unit</th>
                      <th scope="col">Slug</th>
                      <th scope="col">Jenis</th>
                      <th scope="col">Aksi</th>
                    </tr>
                  </thead>

                  <tbody>
                    {units.map((u) => (
                      <tr key={u.id}>
                        <td className="text-body">{u.id}</td>
                        <td className="text-body">{u.name}</td>
                        <td className="text-body">{u.slug}</td>
                        <td className="text-body text-capitalize">{u.type}</td>

                        <td>
                          <div className="d-flex align-items-center gap-1">

                            {/* EDIT */}
                            <button
                              className="ps-0 border-0 bg-transparent lh-1 position-relative top-2"
                              onClick={() => {
                                setEditData(u);
                                setShowModal(true);
                              }}
                            >
                              <span className="material-symbols-outlined fs-16 text-body">
                                edit
                              </span>
                            </button>

                            {/* DELETE */}
                            <button
                              className="ps-0 border-0 bg-transparent lh-1 position-relative top-2"
                              onClick={() => handleDelete(u.id)}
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

      {/* MODAL */}
      <UnitModal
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
