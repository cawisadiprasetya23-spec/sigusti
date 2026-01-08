//D:\surat-menyurat-monorepo\apps\web\src\components\MasterData\UnitKerjaForm\index.js
"use client";

import { useState, useEffect } from "react";

export default function UnitKerjaForm({ selectedUnit, onSuccess }) {
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [type, setType] = useState("bidang");
  const [parentId, setParentId] = useState("");

  useEffect(() => {
    if (selectedUnit) {
      setName(selectedUnit.name);
      setSlug(selectedUnit.slug);
      setType(selectedUnit.type);
      setParentId(selectedUnit.parent_id || "");
    } else {
      setName("");
      setSlug("");
      setType("bidang");
      setParentId("");
    }
  }, [selectedUnit]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    const payload = {
      name,
      slug,
      type,
      parent_id: parentId || null,
    };

    const method = selectedUnit ? "PUT" : "POST";
    const url = selectedUnit ? `/api/units/${selectedUnit.id}` : "/api/units";

    await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    onSuccess();
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="mb-3">
        <label>Nama Unit</label>
        <input
          className="form-control"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
      </div>

      <div className="mb-3">
        <label>Slug</label>
        <input
          className="form-control"
          value={slug}
          onChange={(e) => setSlug(e.target.value)}
          required
        />
      </div>

      <div className="mb-3">
        <label>Tipe Unit</label>
        <select className="form-control" value={type} onChange={(e) => setType(e.target.value)}>
          <option value="kepala">Kepala</option>
          <option value="sekretariat">Sekretariat</option>
          <option value="bidang">Bidang</option>
          <option value="lainnya">Lainnya</option>
        </select>
      </div>

      <div className="mb-3">
        <label>Parent Unit (opsional)</label>
        <input
          className="form-control"
          value={parentId}
          onChange={(e) => setParentId(e.target.value)}
          placeholder="ID parent (jika ada)"
        />
      </div>

      <button className="btn btn-primary w-100" type="submit">
        Simpan
      </button>
    </form>
  );
}
