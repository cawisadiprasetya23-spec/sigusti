"use client";
import { useState } from "react";
import { Card, Form, Button, Badge } from "react-bootstrap";

export default function SuratKeluarVerifyHashCard() {
  const [id, setId] = useState("");
  const [sha256, setSha256] = useState("");
  const [result, setResult] = useState(null);

  const handleVerify = (e) => {
    e.preventDefault();
    if (!id || !sha256) {
      alert("ID dan SHA256 harus diisi");
      return;
    }
    // Dummy: contoh saja
    setResult({ match: sha256 === "dummysha", stored_sha256: "dummysha" });
  };

  return (
    <Card>
      <Card.Body>
        <h4>Verifikasi Hash Surat Keluar</h4>
        <Form className="mb-3" onSubmit={handleVerify}>
          <Form.Group>
            <Form.Label>ID Surat Keluar</Form.Label>
            <Form.Control value={id} onChange={(e) => setId(e.target.value)} />
          </Form.Group>
          <Form.Group>
            <Form.Label>SHA256</Form.Label>
            <Form.Control value={sha256} onChange={(e) => setSha256(e.target.value)} />
          </Form.Group>
          <Button type="submit" className="mt-2">Verifikasi</Button>
        </Form>
        {result && (
          <div>
            {result.match ? (
              <Badge bg="success">MATCH</Badge>
            ) : (
              <Badge bg="danger">MISMATCH</Badge>
            )}
            <div>SHA256 di Sistem: <code>{result.stored_sha256}</code></div>
          </div>
        )}
      </Card.Body>
    </Card>
  );
}