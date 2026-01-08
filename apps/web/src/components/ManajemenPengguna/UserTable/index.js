"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { Card, Table } from "react-bootstrap";
import Image from "next/image";
import UserModal from "../UserModal";

export default function UserTable() {
  const { data: session } = useSession();
  const token = session?.backendToken;

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editData, setEditData] = useState(null);
  const [error, setError] = useState("");

  const fetchUsers = async () => {
    if (!token) return;
    setLoading(true);
    setError("");

    try {
      const res = await fetch("http://localhost:5000/api/users", {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();

      if (json.success) {
        setUsers(json.data);
      } else {
        setError("Gagal memuat data pengguna");
      }
    } catch (err) {
      console.error("GAGAL FETCH USERS:", err);
      setError("Terjadi kesalahan saat mengambil data");
    }

    setLoading(false);
  };

  useEffect(() => {
    if (token) fetchUsers();
  }, [token]);

  const handleSubmit = async (data) => {
    const method = editData ? "PUT" : "POST";
    const url = editData
      ? `http://localhost:5000/api/users/${editData.id}`
      : "http://localhost:5000/api/users";

    try {
      await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(data),
      });

      setShowModal(false);
      setEditData(null);
      fetchUsers();
    } catch (err) {
      console.error("GAGAL SIMPAN USER:", err);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Hapus pengguna ini?")) return;

    try {
      await fetch(`http://localhost:5000/api/users/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });

      fetchUsers();
    } catch (err) {
      console.error("GAGAL HAPUS USER:", err);
    }
  };

  return (
    <>
      <Card className="bg-white border-0 rounded-3 mb-4">
        <Card.Body className="p-0">
          <div className="p-4">
            <div className="d-flex justify-content-between align-items-center flex-wrap gap-3">
              <h3 className="mb-0">Daftar Pengguna</h3>

              <button
                className="btn btn-primary d-flex align-items-center gap-2 lh-1 px-3 py-2"
                onClick={() => {
                  setEditData(null);
                  setShowModal(true);
                }}
              >
                <span className="material-symbols-outlined fs-18">add</span>
                Tambah Pengguna
              </button>
            </div>
          </div>

          <div className="default-table-area style-two all-projects">
            <div className="table-responsive">
              {loading ? (
                <p className="text-center py-3">Memuat data...</p>
              ) : error ? (
                <p className="text-center text-danger py-3">{error}</p>
              ) : users.length === 0 ? (
                <p className="text-center py-3">Belum ada data pengguna</p>
              ) : (
                <Table className="align-middle">
                  <thead>
                    <tr>
                      <th scope="col">Foto</th>
                      <th scope="col">Nama</th>
                      <th scope="col">Role</th>
                      <th scope="col">Unit</th>
                      <th scope="col">Status</th>
                      <th scope="col">Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((u) => (
                      <tr key={u.id}>
                        <td>
                          <Image
                            src={u.photo || "/images/default-avatar.png"}
                            className="wh-34 lh-34 rounded-circle border border-1 border-color-white"
                            alt="user"
                            width={34}
                            height={34}
                          />
                        </td>
                        <td>
                          <div className="fw-medium">{u.full_name}</div>
                          <div className="text-muted fs-12">{u.username}</div>
                        </td>
                        <td>{u.role_name}</td>
                        <td>{u.unit_name}</td>
                        <td>{u.active ? "Aktif" : "Nonaktif"}</td>
                        <td>
                          <div className="d-flex align-items-center gap-1">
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

      <UserModal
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
