"use client";

import { useCallback, useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { Card, Table, Badge } from "react-bootstrap";
import DisposisiForm from "@/components/Disposisi/DisposisiForm";

export default function DisposisiTable() {
  const { data: session } = useSession();
  const token = session?.backendToken;

  const [items, setItems] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);

  const [showModal, setShowModal] = useState(false);
  const [editData, setEditData] = useState(null);

  const [notice, setNotice] = useState({ type: "", text: "" });

  const fetchData = useCallback(async () => {
    if (!token) return;

    setLoading(true);
    try {
      const res = await fetch(
        `http://localhost:5000/api/disposisi?search=${encodeURIComponent(search)}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const json = await res.json();
      if (json.success) setItems(json.data || []);
      else setNotice({ type: "danger", text: json.message || "Gagal memuat disposisi" });
    } catch (err) {
      console.error("FETCH DISPOSISI ERROR:", err);
      setNotice({ type: "danger", text: "Gagal memuat disposisi" });
    } finally {
      setLoading(false);
    }
  }, [token, search]);

  useEffect(() => {
    if (token) fetchData();
  }, [token, fetchData]);

  const handleEdit = useCallback(
    async (id) => {
      if (!token) return;

      try {
        const res = await fetch(`http://localhost:5000/api/disposisi/${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const json = await res.json();
        if (json.success) {
          setEditData(json.data);
          setShowModal(true);
        } else {
          setNotice({ type: "danger", text: json.message || "Gagal mengambil detail disposisi" });
        }
      } catch (err) {
        console.error("EDIT DISPOSISI ERROR:", err);
        setNotice({ type: "danger", text: "Gagal mengambil detail disposisi" });
      }
    },
    [token]
  );

  const handleDelete = useCallback(
    async (id) => {
      if (!token) return;
      if (!confirm("Hapus disposisi ini?")) return;

      try {
        const res = await fetch(`http://localhost:5000/api/disposisi/${id}`, {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        });
        const json = await res.json();
        if (!res.ok || !json.success) throw new Error(json.message || "Gagal menghapus disposisi");
        setNotice({ type: "success", text: json.message || "Berhasil menghapus disposisi" });
        await fetchData();
      } catch (err) {
        console.error("DELETE DISPOSISI ERROR:", err);
        setNotice({ type: "danger", text: err.message || "Gagal menghapus disposisi" });
      }
    },
    [token, fetchData]
  );

  const handleSubmit = useCallback(
    async (payload) => {
      if (!token) return;

      try {
        const isEdit = !!editData?.id;
        const url = isEdit
          ? `http://localhost:5000/api/disposisi/${editData.id}`
          : "http://localhost:5000/api/disposisi";

        const method = isEdit ? "PUT" : "POST";

        const res = await fetch(url, {
          method,
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        });

        const json = await res.json();
        if (!res.ok || !json.success) throw new Error(json.message || "Gagal menyimpan disposisi");

        setNotice({ type: "success", text: json.message || "Berhasil menyimpan disposisi" });
        setShowModal(false);
        setEditData(null);
        await fetchData();
      } catch (err) {
        console.error("SUBMIT DISPOSISI ERROR:", err);
        setNotice({ type: "danger", text: err.message || "Gagal menyimpan disposisi" });
      }
    },
    [token, editData?.id, fetchData]
  );

  return (
    <>
      <Card className="bg-white border-0 rounded-3 mb-4">
        <Card.Body className="p-0">
          <div className="p-4 d-flex justify-content-between align-items-center">
            <h4 className="mb-0">Disposisi</h4>

            <button
              className="btn btn-primary"
              onClick={() => {
                setNotice({ type: "", text: "" });
                setEditData(null);
                setShowModal(true);
              }}
            >
              Tambah Disposisi
            </button>
          </div>

          {notice.text && (
            <div className={`alert alert-${notice.type} mx-4 mt-0 mb-3`} role="alert">
              {notice.text}
            </div>
          )}

          <div className="px-4 pb-3" style={{ maxWidth: "320px" }}>
            <input
              type="text"
              className="form-control"
              placeholder="Cari nomor surat / asal / perihal / instruksi..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="table-responsive">
            <Table className="align-middle">
              <thead>
                <tr>
                  <th>Surat</th>
                  <th>Dari Unit</th>
                  <th>Kepada Unit</th>
                  <th>Status</th>
                  <th>Due Date</th>
                  <th>Aksi</th>
                </tr>
              </thead>

              <tbody>
                {items.map((d) => (
                  <tr key={d.id}>
                    <td>
                      <div className="fw-semibold">{d.nomor_surat}</div>
                      <div className="text-muted small">{d.perihal}</div>
                    </td>
                    <td>{d.dari_unit_name || "-"}</td>
                    <td>{d.kepada_unit_name || "-"}</td>
                    <td>
                      <Badge bg={d.status === "done" ? "success" : d.status === "cancelled" ? "secondary" : "info"}>
                        {d.status}
                      </Badge>
                    </td>
                    <td>{d.due_date || "-"}</td>
                    <td>
                      <button className="btn btn-sm btn-light me-2" onClick={() => handleEdit(d.id)}>
                        Edit
                      </button>
                      <button className="btn btn-sm btn-danger" onClick={() => handleDelete(d.id)}>
                        Hapus
                      </button>
                    </td>
                  </tr>
                ))}

                {!items.length && !loading && (
                  <tr>
                    <td colSpan="6" className="text-center py-4 text-muted">
                      Tidak ada data
                    </td>
                  </tr>
                )}

                {loading && (
                  <tr>
                    <td colSpan="6" className="text-center py-4 text-muted">
                      Memuat...
                    </td>
                  </tr>
                )}
              </tbody>
            </Table>
          </div>
        </Card.Body>
      </Card>

      <DisposisiForm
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