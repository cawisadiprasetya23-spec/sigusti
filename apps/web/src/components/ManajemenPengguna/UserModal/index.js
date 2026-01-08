"use client";

import { useState, useEffect } from "react";
import { Modal } from "react-bootstrap";
import { useSession } from "next-auth/react";

export default function UserModal({ show, onClose, onSubmit, defaultValue }) {
  const { data: session } = useSession();
  const token = session?.backendToken;

  const [username, setUsername] = useState("");
  const [fullName, setFullName] = useState("");
  const [nip, setNip] = useState("");
  const [password, setPassword] = useState(""); // ⬅️ PASSWORD BARU
  const [roleId, setRoleId] = useState("");
  const [unitId, setUnitId] = useState("");
  const [active, setActive] = useState(true);

  const [roles, setRoles] = useState([]);
  const [units, setUnits] = useState([]);

  // FETCH ROLE & UNIT
  useEffect(() => {
    if (!show || !token) return;

    const fetchOptions = async () => {
      try {
        const [roleRes, unitRes] = await Promise.all([
          fetch("http://localhost:5000/api/roles", {
            headers: { Authorization: `Bearer ${token}` },
          }),
          fetch("http://localhost:5000/api/units", {
            headers: { Authorization: `Bearer ${token}` },
          }),
        ]);

        const roleJson = await roleRes.json();
        const unitJson = await unitRes.json();

        if (roleJson.success) setRoles(roleJson.data);
        if (unitJson.success) setUnits(unitJson.data);
      } catch (err) {
        console.error("GAGAL FETCH ROLE/UNIT:", err);
      }
    };

    fetchOptions();
  }, [show, token]);

  // SET DEFAULT VALUE
  useEffect(() => {
    if (defaultValue) {
      setUsername(defaultValue.username || "");
      setFullName(defaultValue.full_name || "");
      setNip(defaultValue.nip || "");
      setRoleId(defaultValue.role_id || "");
      setUnitId(defaultValue.unit_id || "");
      setActive(defaultValue.active === 1 || defaultValue.active === true);
      setPassword(""); // password tidak pernah ditampilkan
    } else {
      setUsername("");
      setFullName("");
      setNip("");
      setRoleId("");
      setUnitId("");
      setActive(true);
      setPassword("");
    }
  }, [defaultValue, show]);

  // SUBMIT
  const handleSubmit = () => {
    if (!username.trim()) {
      alert("Username wajib diisi");
      return;
    }
    if (!roleId) {
      alert("Role wajib dipilih");
      return;
    }
    if (!defaultValue && !password.trim()) {
      alert("Password wajib diisi untuk pengguna baru");
      return;
    }

    onSubmit({
      username,
      full_name: fullName,
      nip,
      role_id: roleId || null,
      unit_id: unitId || null,
      active: active ? 1 : 0,
      password: password || null, // ⬅️ password opsional saat edit
    });
  };

  return (
    <Modal show={show} onHide={onClose} centered>
      <div className="modal-content">

        {/* HEADER */}
        <div className="modal-header p-4">
          <h5 className="modal-title">
            {defaultValue ? "Edit Pengguna" : "Tambah Pengguna"}
          </h5>
          <button type="button" className="btn-close" onClick={onClose}></button>
        </div>

        {/* BODY */}
        <div className="modal-body p-4">

          {/* Username */}
          <div className="mb-3">
            <label className="form-label">Username *</label>
            <input
              className="form-control"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />
          </div>

          {/* Password */}
          <div className="mb-3">
            <label className="form-label">
              Password {defaultValue ? "(opsional)" : "*"}
            </label>
            <input
              type="password"
              className="form-control"
              placeholder={defaultValue ? "Biarkan kosong jika tidak diubah" : ""}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          {/* Nama */}
          <div className="mb-3">
            <label className="form-label">Nama Lengkap</label>
            <input
              className="form-control"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
            />
          </div>

          {/* NIP */}
          <div className="mb-3">
            <label className="form-label">NIP</label>
            <input
              className="form-control"
              value={nip}
              onChange={(e) => setNip(e.target.value)}
            />
          </div>

          {/* Role */}
          <div className="mb-3">
            <label className="form-label">Role *</label>
            <select
              className="form-select"
              value={roleId}
              onChange={(e) => setRoleId(e.target.value)}
            >
              <option value="">Pilih Role</option>
              {roles.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name}
                </option>
              ))}
            </select>
          </div>

          {/* Unit */}
          <div className="mb-3">
            <label className="form-label">Unit Kerja</label>
            <select
              className="form-select"
              value={unitId}
              onChange={(e) => setUnitId(e.target.value)}
            >
              <option value="">Pilih Unit</option>
              {units.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name}
                </option>
              ))}
            </select>
          </div>

          {/* Active */}
          <div className="form-check mb-0">
            <input
              className="form-check-input"
              type="checkbox"
              id="user-active"
              checked={active}
              onChange={(e) => setActive(e.target.checked)}
            />
            <label className="form-check-label" htmlFor="user-active">
              Aktif
            </label>
          </div>
        </div>

        {/* FOOTER */}
        <div className="modal-footer p-4 d-flex justify-content-end gap-2">
          <button className="btn btn-light" onClick={onClose}>
            Batal
          </button>
          <button className="btn btn-primary" onClick={handleSubmit}>
            Simpan
          </button>
        </div>

      </div>
    </Modal>
  );
}
