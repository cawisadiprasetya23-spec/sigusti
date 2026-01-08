"use client";
import { useState } from "react";
import { Form, Button, Alert } from "react-bootstrap";

export default function VerifikasiHashForm() {
  const [hash, setHash] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setResult(null);

    const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/surat-keluar/verifikasi-hash`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ hash }),
    });
    const json = await res.json();
    if (!json.success) {
      setError(json.message || "Surat tidak valid");
    } else {
      setResult(json.data);
    }
  };

  return (
    <>
      <Form onSubmit={handleSubmit}>
        <Form.Group className="mb-3">
          <Form.Label>Hash Surat (SHA256)</Form.Label>
          <Form.Control
            type="text"
            value={hash}
            onChange={(e) => setHash(e.target.value)}
            placeholder="Tempel hash dari QR / sistem lain"
          />
        </Form.Group>
        <Button type="submit" variant="primary">
          Verifikasi
        </Button>
      </Form>

      {error && <Alert variant="danger" className="mt-3">{error}</Alert>}

      {result && (
        <Alert variant="success" className="mt-3">
          <div><strong>Perihal:</strong> {result.perihal}</div>
          <div><strong>Nomor Surat:</strong> {result.nomor_surat}</div>
          <div><strong>Status:</strong> {result.status}</div>
        </Alert>
      )}
    </>
  );
}
