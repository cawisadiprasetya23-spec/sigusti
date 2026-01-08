"use client";

import { useSession } from "next-auth/react";
import { useState, useEffect } from "react";
import { Modal, Button } from "react-bootstrap";

export default function SuratClassificationModal({
  show,
  onClose,
  onSubmit,
  defaultValue,
}) {
  const [code, setCode] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [parentCode, setParentCode] = useState("");
  const [level, setLevel] = useState(1);

  const [parents, setParents] = useState([]);
  const [codeExists, setCodeExists] = useState(false);

  const { data: session } = useSession();
  const token = session?.backendToken;

  // ============================
  // LOAD PARENT LIST
  // ============================
  const loadParents = async () => {
    if (!token) return;

    try {
      const res = await fetch("http://localhost:5000/api/surat-classifications", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const json = await res.json();

      if (json.success) {
        setParents(json.data);
      } else {
        console.error("Gagal load parent:", json);
      }
    } catch (err) {
      console.error("GAGAL LOAD PARENT:", err);
    }
  };

  // ============================
  // VALIDASI KODE UNIK (REAL-TIME)
  // ============================
  const checkCode = async (value) => {
    // Jika kosong → tidak perlu validasi
    if (!value) {
      setCodeExists(false);
      return;
    }

    // Jika sedang edit dan kode tidak berubah → valid
    if (defaultValue?.code === value) {
      setCodeExists(false);
      return;
    }

    try {
      const res = await fetch(
        `http://localhost:5000/api/surat-classifications/check-code?code=${value}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      const json = await res.json();
      if (json.success) {
        setCodeExists(json.exists);
      }
    } catch (err) {
      console.error("GAGAL CEK KODE:", err);
    }
  };

  // Jalankan ulang ketika token sudah siap
  useEffect(() => {
    if (token) loadParents();
  }, [token]);

  // ============================
  // SET DEFAULT VALUE
  // ============================
  useEffect(() => {
    if (defaultValue) {
      setCode(defaultValue.code);
      setTitle(defaultValue.title);
      setDescription(defaultValue.description || "");
      setParentCode(defaultValue.parent_code || "");
      setLevel(defaultValue.level);
      setCodeExists(false); // reset validasi
    } else {
      setCode("");
      setTitle("");
      setDescription("");
      setParentCode("");
      setLevel(1);
      setCodeExists(false);
    }
  }, [defaultValue]);

  const handleSubmit = () => {
    if (codeExists) return; // safety
    onSubmit({
      code,
      title,
      description,
      parent_code: parentCode || null,
      level,
    });
  };

  return (
    <Modal show={show} onHide={onClose} centered>
      <div className="modal-content">
        <div className="modal-header p-4">
          <h5 className="modal-title">
            {defaultValue ? "Edit Klasifikasi Surat" : "Tambah Klasifikasi Surat"}
          </h5>
          <button type="button" className="btn-close" onClick={onClose}></button>
        </div>

        <div className="modal-body p-4">
          {/* KODE */}
          <div className="mb-3">
            <label className="form-label">Kode</label>
            <input
              type="text"
              className={`form-control ${codeExists ? "is-invalid" : ""}`}
              value={code}
              onChange={(e) => {
                const val = e.target.value;
                setCode(val);
                checkCode(val);
              }}
            />
            {codeExists && (
              <div className="invalid-feedback">
                Kode sudah digunakan. Gunakan kode lain.
              </div>
            )}
          </div>

          {/* JUDUL */}
          <div className="mb-3">
            <label className="form-label">Judul</label>
            <input
              type="text"
              className="form-control"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          {/* DESKRIPSI */}
          <div className="mb-3">
            <label className="form-label">Deskripsi</label>
            <textarea
              className="form-control"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            ></textarea>
          </div>

          {/* ============================
              DROPDOWN PARENT (TREE VIEW)
          ============================ */}
          <div className="mb-3">
            <label className="form-label">Parent Code</label>
            <select
              className="form-select"
              value={parentCode}
              onChange={(e) => setParentCode(e.target.value)}
            >
              <option value="">(Tidak ada parent)</option>

              {parents
                .sort((a, b) => a.code.localeCompare(b.code))
                .map((p) => {
                  const indent = "— ".repeat(p.level - 1);
                  return (
                    <option key={p.id} value={p.code}>
                      {indent}
                      {p.code} — {p.title}
                    </option>
                  );
                })}
            </select>
          </div>

          {/* LEVEL */}
          <div className="mb-3">
            <label className="form-label">Level</label>
            <input
              type="number"
              className="form-control"
              value={level}
              onChange={(e) => setLevel(Number(e.target.value))}
            />
          </div>
        </div>

        <div className="modal-footer p-4 d-flex justify-content-end gap-2">
          <Button variant="light" onClick={onClose}>
            Batal
          </Button>
          <Button variant="primary" onClick={handleSubmit} disabled={codeExists}>
            Simpan
          </Button>
        </div>
      </div>
    </Modal>
  );
}
