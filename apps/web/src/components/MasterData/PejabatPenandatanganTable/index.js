"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { Card, Table, Badge } from "react-bootstrap";
import PejabatPenandatanganModal from "../PejabatPenandatanganModal";

export default function PejabatPenandatanganTable() {
  const { data: session } = useSession();
  const token = session?.backendToken;

  const [items, setItems] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editData, setEditData] = useState(null);

  const fetchData = async () => {
    if (!token) return;

    setLoading(true);

    const res = await fetch(`http://localhost:5000/api/pejabat-ttd?search=${search}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const json = await res.json();
    if (json.success) setItems(json.data);

    setLoading(false);
  };

  useEffect(() => {
    if (token) fetchData();
  }, [token, search]);

  const handleDelete = async (id) => {
    if (!confirm("Nonaktifkan pejabat ini?")) return;

    await fetch(`http://localhost:5000/api/pejabat-ttd/${id}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    fetchData();
  };

  const handleSubmit = async (data) => {
    const method = editData ? "PUT" : "POST";
    const url = editData
      ? `http://localhost:5000/api/pejabat-ttd/${editData.id}`
      : `http://localhost:5000/api/pejabat-ttd`;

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
    fetchData();
  };

  return (
    <>
      <Card className="bg-white border-0 rounded-3 mb-4">
        <Card.Body className="p-0">
          <div className="p-4 d-flex justify-content-between align-items-center">
            <h4 className="mb-0">Daftar Pejabat Penandatangan</h4>

            <button
              className="btn btn-primary"
              onClick={() => {
                setEditData(null);
                setShowModal(true);
              }}
            >
              Tambah Pejabat
            </button>
          </div>

          <div className="px-4 pb-3" style={{ maxWidth: "300px" }}>
            <input
              type="text"
              className="form-control"
              placeholder="Cari nama / jabatan / NIP..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="table-responsive">
            <Table className="align-middle">
              <thead>
                <tr>
                  <th>Nama</th>
                  <th>NIP</th>
                  <th>Jabatan</th>
                  <th>Unit Kerja</th>
                  <th>Status</th>
                  <th>Aksi</th>
                </tr>
              </thead>

              <tbody>
                {items.map((item) => (
                  <tr key={item.id}>
                    <td>{item.nama}</td>
                    <td>{item.nip || "-"}</td>
                    <td>{item.jabatan}</td>
                    <td>{item.unit_name}</td>
                    <td>
                      {item.aktif ? (
                        <Badge bg="success">Aktif</Badge>
                      ) : (
                        <Badge bg="secondary">Nonaktif</Badge>
                      )}
                    </td>
                    <td>
                      <button
                        className="btn btn-sm btn-light me-2"
                        onClick={() => {
                          setEditData(item);
                          setShowModal(true);
                        }}
                      >
                        Edit
                      </button>

                      <button
                        className="btn btn-sm btn-danger"
                        onClick={() => handleDelete(item.id)}
                      >
                        Nonaktifkan
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </div>
        </Card.Body>
      </Card>

      <PejabatPenandatanganModal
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
