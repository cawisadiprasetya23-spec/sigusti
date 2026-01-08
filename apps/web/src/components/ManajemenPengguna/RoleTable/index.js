"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { Card, Table, Button } from "react-bootstrap";
import RoleModal from "@/components/ManajemenPengguna/RoleModal";

export default function RoleTable() {
  const { data: session } = useSession();
  const token = session?.backendToken;

  const [roles, setRoles] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editData, setEditData] = useState(null);
  const [loading, setLoading] = useState(false);

  const [alert, setAlert] = useState({ show: false, type: "", message: "" });

  const showAlert = (type, message) => {
    setAlert({ show: true, type, message });
    setTimeout(() => setAlert({ show: false, type: "", message: "" }), 2500);
  };

  // ============================
  // FETCH ROLES
  // ============================
  const fetchRoles = async () => {
    if (!token) return;

    setLoading(true);
    try {
      const res = await fetch("http://localhost:5000/api/roles", {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const json = await res.json();
      if (json.success) setRoles(json.data);
      else showAlert("danger", "Gagal memuat data role");
    } catch (err) {
      showAlert("danger", "Gagal memuat data role");
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchRoles();
  }, [token]);

  // ============================
  // ADD / EDIT ROLE
  // ============================
  const handleAdd = () => {
    setEditData(null);
    setShowModal(true);
  };

  const handleEdit = (role) => {
    setEditData(role);
    setShowModal(true);
  };

  const handleSubmit = async (name) => {
    if (!token) return;

    setLoading(true);
    try {
      if (editData) {
        await fetch(`http://localhost:5000/api/roles/${editData.id}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ name }),
        });
        showAlert("success", "Role berhasil diperbarui");
      } else {
        await fetch("http://localhost:5000/api/roles", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ name }),
        });
        showAlert("success", "Role berhasil ditambahkan");
      }

      setShowModal(false);
      fetchRoles();
    } catch (err) {
      showAlert("danger", "Gagal menyimpan role");
    }
    setLoading(false);
  };

  // ============================
  // DELETE ROLE
  // ============================
  const handleDelete = async (id) => {
    if (!confirm("Yakin ingin menghapus role ini?")) return;
    if (!token) return;

    setLoading(true);
    try {
      await fetch(`http://localhost:5000/api/roles/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      showAlert("success", "Role berhasil dihapus");
      fetchRoles();
    } catch (err) {
      showAlert("danger", "Gagal menghapus role");
    }
    setLoading(false);
  };

  // ============================
  // RENDER
  // ============================
  return (
    <>
      {alert.show && (
        <div
          className={`alert alert-${alert.type} bg-${alert.type} bg-opacity-10 border-0 text-${alert.type} fw-semibold rounded-3 py-2 px-3 mb-3`}
        >
          {alert.message}
        </div>
      )}

      <Card className="bg-white border-0 rounded-3 mb-4">
        <Card.Body className="p-0">
          <div className="p-4 d-flex justify-content-between align-items-center flex-wrap gap-3">
            <h3 className="mb-0">Daftar Role</h3>

            <Button variant="primary" className="px-3 py-2" onClick={handleAdd}>
              + Tambah Role
            </Button>
          </div>

          {loading ? (
            <div className="text-center py-4">
              <div className="spinner-border text-primary" role="status"></div>
            </div>
          ) : (
            <div className="default-table-area style-two">
              <div className="table-responsive">
                <Table className="align-middle">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Nama Role</th>
                      <th>Aksi</th>
                    </tr>
                  </thead>

                  <tbody>
                    {roles.map((role, index) => (
                      <tr key={role.id}>
                        <td className="text-body">{index + 1}</td>
                        <td className="fw-medium">{role.name}</td>

                        <td>
                          <div className="d-flex align-items-center gap-1">
                            <button
                              className="ps-0 border-0 bg-transparent lh-1"
                              onClick={() => handleEdit(role)}
                            >
                              <span className="material-symbols-outlined fs-16 text-body">
                                edit
                              </span>
                            </button>

                            <button
                              className="ps-0 border-0 bg-transparent lh-1"
                              onClick={() => handleDelete(role.id)}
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
              </div>
            </div>
          )}
        </Card.Body>
      </Card>

      <RoleModal
        show={showModal}
        onClose={() => setShowModal(false)}
        onSubmit={handleSubmit}
        defaultValue={editData}
      />
    </>
  );
}
