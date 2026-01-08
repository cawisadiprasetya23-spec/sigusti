//D:\surat-menyurat-monorepo\apps\web\src\components\SuratMasuk\SuratMasukTable.js
"use client";

import { useCallback, useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { Card, Table, Badge } from "react-bootstrap";
import SuratMasukForm from "@/components/SuratMasuk/SuratMasukForm";

export default function SuratMasukTable() {
  const { data: session } = useSession();
  const token = session?.backendToken;

  const [items, setItems] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);

  const [showModal, setShowModal] = useState(false);
  const [editData, setEditData] = useState(null);

  // Notifikasi sukses/gagal (jangan panggil setNotice di luar handler/event!)
  const [notice, setNotice] = useState({ type: "", text: "" });

  const fetchData = useCallback(async () => {
    if (!token) return;

    setLoading(true);
    try {
      const res = await fetch(
        `http://localhost:5000/api/surat-masuk?search=${encodeURIComponent(search)}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      const json = await res.json();
      if (json.success) setItems(json.data || []);
    } catch (err) {
      console.error("FETCH LIST ERROR:", err);
      setNotice({ type: "danger", text: "Gagal memuat data surat masuk" });
    } finally {
      setLoading(false);
    }
  }, [token, search]);

  useEffect(() => {
    if (token) fetchData();
  }, [token, fetchData]);

  const handleDelete = useCallback(
    async (id) => {
      if (!token) return;
      if (!confirm("Hapus surat masuk ini?")) return;

      try {
        const res = await fetch(`http://localhost:5000/api/surat-masuk/${id}`, {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        });

        // ambil response (kalau JSON)
        let json = null;
        const ct = res.headers.get("content-type") || "";
        if (ct.includes("application/json")) json = await res.json();

        if (!res.ok || (json && !json.success)) {
          throw new Error(json?.message || `Gagal menghapus (${res.status})`);
        }

        setNotice({ type: "success", text: json?.message || "Berhasil menghapus surat masuk" });
        await fetchData();
      } catch (err) {
        console.error("DELETE ERROR:", err);
        setNotice({ type: "danger", text: err.message || "Gagal menghapus data" });
      }
    },
    [token, fetchData]
  );

  const handleEdit = useCallback(
    async (id) => {
      if (!token) return;

      try {
        const res = await fetch(`http://localhost:5000/api/surat-masuk/${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        const json = await res.json();
        if (json.success) {
          setEditData(json.data);
          setShowModal(true);
        } else {
          setNotice({ type: "danger", text: json.message || "Gagal mengambil detail surat" });
        }
      } catch (err) {
        console.error("EDIT FETCH ERROR:", err);
        setNotice({ type: "danger", text: "Gagal mengambil detail surat" });
      }
    },
    [token]
  );

  const handleSubmit = useCallback(
    async (data) => {
      if (!token) {
        setNotice({ type: "danger", text: "Token tidak ada, silakan login ulang" });
        return;
      }

      try {
        const isEdit = !!editData?.id;

        const url = isEdit
          ? `http://localhost:5000/api/surat-masuk/${editData.id}`
          : "http://localhost:5000/api/surat-masuk";

        const method = isEdit ? "PUT" : "POST";

        const formData = new FormData();

        // append semua field non-file (hindari null/undefined agar tidak jadi "null")
        Object.entries(data).forEach(([key, value]) => {
          if (key === "file_surat") return;

          if (value === null || value === undefined) return;
          if (typeof value === "string" && value.trim() === "") return;

          formData.append(key, value);
        });

        // append file jika ada
        if (data.file_surat instanceof File) {
          formData.append("file_surat", data.file_surat);
        }

        const res = await fetch(url, {
          method,
          headers: {
            Authorization: `Bearer ${token}`,
            // JANGAN set Content-Type untuk FormData
          },
          body: formData,
        });

        const contentType = res.headers.get("content-type") || "";
        const raw = await res.text();

        if (!contentType.includes("application/json")) {
          throw new Error(`Non-JSON response (${res.status}): ${raw}`);
        }

        const json = JSON.parse(raw);

        if (!res.ok || !json.success) {
          throw new Error(json.message || `Request failed (${res.status})`);
        }

        // sukses
        setNotice({ type: "success", text: json.message || "Berhasil menyimpan surat masuk" });
        setShowModal(false);
        setEditData(null);
        await fetchData();
      } catch (err) {
        console.error("ERROR SUBMIT:", err);
        setNotice({ type: "danger", text: err.message || "Gagal menyimpan data" });
      }
    },
    [token, editData?.id, fetchData]
  );

  return (
    <>
      <Card className="bg-white border-0 rounded-3 mb-4">
        <Card.Body className="p-0">
          <div className="p-4 d-flex justify-content-between align-items-center">
            <h4 className="mb-0">Daftar Surat Masuk</h4>

            <button
              className="btn btn-primary"
              onClick={() => {
                setNotice({ type: "", text: "" });
                setEditData(null);
                setShowModal(true);
              }}
            >
              Tambah Surat Masuk
            </button>
          </div>

          {notice.text && (
            <div className={`alert alert-${notice.type} mx-4 mt-0 mb-3`} role="alert">
              {notice.text}
            </div>
          )}

          <div className="px-4 pb-3" style={{ maxWidth: "300px" }}>
            <input
              type="text"
              className="form-control"
              placeholder="Cari nomor / asal / perihal..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="table-responsive">
            <Table className="align-middle">
              <thead>
                <tr>
                  <th>Tgl Terima</th>
                  <th>Nomor Surat</th>
                  <th>Asal Surat</th>
                  <th>Perihal</th>
                  <th>Jenis</th>
                  <th>Unit Tujuan</th>
                  <th>Status</th>
                  <th>Aksi</th>
                </tr>
              </thead>

              <tbody>
                {items.map((item) => (
                  <tr key={item.id}>
                    <td>{item.tanggal_terima}</td>
                    <td>{item.nomor_surat}</td>
                    <td>{item.asal_surat}</td>
                    <td>{item.perihal}</td>
                    <td>{item.jenis_name}</td>
                    <td>{item.unit_name}</td>
                    <td>
                      <Badge bg={item.status_surat_id === 5 ? "secondary" : "success"}>
                        {item.status_name}
                      </Badge>
                    </td>
                    <td>
                      <button
                        className="btn btn-sm btn-light me-2"
                        onClick={() => handleEdit(item.id)}
                      >
                        Edit
                      </button>

                      <button
                        className="btn btn-sm btn-danger"
                        onClick={() => handleDelete(item.id)}
                      >
                        Hapus
                      </button>
                    </td>
                  </tr>
                ))}

                {!items.length && !loading && (
                  <tr>
                    <td colSpan="8" className="text-center py-4 text-muted">
                      Tidak ada data
                    </td>
                  </tr>
                )}

                {loading && (
                  <tr>
                    <td colSpan="8" className="text-center py-4 text-muted">
                      Memuat...
                    </td>
                  </tr>
                )}
              </tbody>
            </Table>
          </div>
        </Card.Body>
      </Card>

      <SuratMasukForm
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

  return (
    <>
      <Card className="bg-white border-0 rounded-3 mb-4">
        <Card.Body className="p-0">
          <div className="p-4 d-flex justify-content-between align-items-center">
            <h4 className="mb-0">Daftar Surat Masuk</h4>

            <button
              className="btn btn-primary"
              onClick={() => {
                setEditData(null);
                setShowModal(true);
              }}
            >
              Tambah Surat Masuk
            </button>
          </div>

          <div className="px-4 pb-3" style={{ maxWidth: "300px" }}>
            <input
              type="text"
              className="form-control"
              placeholder="Cari nomor / asal / perihal..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="table-responsive">
            <Table className="align-middle">
              <thead>
                <tr>
                  <th>Tgl Terima</th>
                  <th>Nomor Surat</th>
                  <th>Asal Surat</th>
                  <th>Perihal</th>
                  <th>Jenis</th>
                  <th>Unit Tujuan</th>
                  <th>Status</th>
                  <th>Aksi</th>
                </tr>
              </thead>

              <tbody>
                {items.map((item) => (
                  <tr key={item.id}>
                    <td>{item.tanggal_terima}</td>
                    <td>{item.nomor_surat}</td>
                    <td>{item.asal_surat}</td>
                    <td>{item.perihal}</td>
                    <td>{item.jenis_name}</td>
                    <td>{item.unit_name}</td>
                    <td>
                      <Badge bg={item.status_surat_id === 5 ? "secondary" : "success"}>
                        {item.status_name}
                      </Badge>
                    </td>
                    <td>
                      <button
                        className="btn btn-sm btn-light me-2"
                        onClick={() => handleEdit(item.id)}
                      >
                        Edit
                      </button>

                      <button
                        className="btn btn-sm btn-danger"
                        onClick={() => handleDelete(item.id)}
                      >
                        Hapus
                      </button>
                    </td>
                  </tr>
                ))}

                {!items.length && !loading && (
                  <tr>
                    <td colSpan="8" className="text-center py-4 text-muted">
                      Tidak ada data
                    </td>
                  </tr>
                )}

                {loading && (
                  <tr>
                    <td colSpan="8" className="text-center py-4 text-muted">
                      Memuat...
                    </td>
                  </tr>
                )}
              </tbody>
            </Table>
          </div>
        </Card.Body>
      </Card>

      <SuratMasukForm
        token={token}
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