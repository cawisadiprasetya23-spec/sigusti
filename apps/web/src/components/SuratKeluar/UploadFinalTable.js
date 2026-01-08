//D:\surat-menyurat-monorepo\apps\web\src\components\SuratKeluar\UploadFinalTable.js
"use client";

import { useState, useEffect, useCallback } from "react";
import { useSession } from "next-auth/react";
import { Table, Button, Badge } from "react-bootstrap";
import UploadFinalForm from "./UploadFinalForm";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE || "http://localhost:5000";

export default function UploadFinalTable() {
  const { data: session } = useSession();
  const token = session?.backendToken;

  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);

  const fetchData = useCallback(async () => {
    if (!token) return;

    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/surat-keluar?status=numbered`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = await res.json();
      if (json.success) setData(json.data || []);
    } catch (err) {
      console.error("FETCH ERROR:", err);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return (
    <>
      <Table hover>
        <thead>
          <tr>
            <th>Perihal</th>
            <th>Nomor Surat</th>
            <th>Status</th>
            <th>Aksi</th>
          </tr>
        </thead>

        <tbody>
          {data.map((item) => (
            <tr key={item.id}>
              <td>{item.perihal}</td>
              <td>{item.nomor_surat}</td>
              <td>
                <Badge bg="info">Menunggu Upload Final</Badge>
              </td>
              <td>
                <Button
                  size="sm"
                  onClick={() => {
                    setSelectedItem(item);
                    setShowModal(true);
                  }}
                >
                  Upload Final
                </Button>
              </td>
            </tr>
          ))}

          {!data.length && !loading && (
            <tr>
              <td colSpan="4" className="text-center py-4 text-muted">
                Tidak ada surat menunggu upload final
              </td>
            </tr>
          )}

          {loading && (
            <tr>
              <td colSpan="4" className="text-center py-4 text-muted">
                Memuat...
              </td>
            </tr>
          )}
        </tbody>
      </Table>

      <UploadFinalForm
        show={showModal}
        defaultValue={selectedItem}
        onClose={() => {
          setShowModal(false);
          setSelectedItem(null);
        }}
        onSubmit={() => {
          setShowModal(false);
          setSelectedItem(null);
          fetchData();
        }}
      />
    </>
  );
}
