//D:\surat-menyurat-monorepo\apps\web\src\components\MasterData\SuratClassificationForm\index.js
"use client";

import { useState } from "react";

export default function SuratClassificationForm({ onSuccess }) {
  const [form, setForm] = useState({
    code: "",
    title: "",
    description: "",
    parent_code: "",
    level: 1,
    is_active: true,
  });

  const submit = async () => {
    await fetch("/api/surat-classifications", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });

    onSuccess?.();
  };

  return (
    <div className="space-y-3">
      <input
        className="input"
        placeholder="Kode"
        value={form.code}
        onChange={(e) => setForm({ ...form, code: e.target.value })}
      />

      <input
        className="input"
        placeholder="Judul"
        value={form.title}
        onChange={(e) => setForm({ ...form, title: e.target.value })}
      />

      <textarea
        className="input"
        placeholder="Deskripsi"
        value={form.description}
        onChange={(e) => setForm({ ...form, description: e.target.value })}
      />

      <input
        className="input"
        placeholder="Parent Code"
        value={form.parent_code}
        onChange={(e) => setForm({ ...form, parent_code: e.target.value })}
      />

      <input
        className="input"
        type="number"
        placeholder="Level"
        value={form.level}
        onChange={(e) => setForm({ ...form, level: Number(e.target.value) })}
      />

      <label className="flex items-center space-x-2">
        <input
          type="checkbox"
          checked={form.is_active}
          onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
        />
        <span>Aktif</span>
      </label>

      <button className="btn-primary" onClick={submit}>
        Simpan
      </button>
    </div>
  );
}
