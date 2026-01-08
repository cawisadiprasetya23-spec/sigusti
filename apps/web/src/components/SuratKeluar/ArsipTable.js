"use client";
import { useEffect, useState } from "react";
import { Table, Button } from "react-bootstrap";
import { useSession } from "next-auth/react";

export default function ArsipSuratKeluarTable() {
  const { data: session } = useSession();
  const token = session?.backendToken;

  const [data, setData] = useState([]);

  const fetchData = async () => {
    const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/surat-keluar/arsip`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const json = await res.json();
    if (json.success) setData(json.data);
  };

  useEffect(() => {
    if (token) fetchData();
  }, [token]);

  const handleArsip = async (id) => {
    await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/surat-keluar/arsip/${id}`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
    });
    fetchData();
  };

  return (
    <Table hover>
      <thead>
        <tr>
          <th>Perihal</th>
          <th>Nomor Surat</th>
          <th>File TTE</th>
          <th>Waktu TTE</th>
          <th>Aksi</th>
        </tr>
      </thead>
      <tbody>
        {data.map((item) => (
          <tr key={item.id}>
            <td>{item.perihal}</td>
            <td>{item.nomor_surat}</td>
            <td>{item.file_tte_pdf ? "Ada" : "-"}</td>
            <td>
              {item.tte_at
                ? new Date(item.tte_at.replace(" ", "T")).toLocaleString()
                : "-"}
            </td>
            <td>
              {/* Jika mau arsip manual dari tte_done, buat tabel lain untuk tte_done */}
              <Button
                size="sm"
                variant="primary"
                href={`${process.env.NEXT_PUBLIC_BACKEND_URL}/${item.file_tte_pdf}`}
                target="_blank"
              >
                Lihat
              </Button>
            </td>
          </tr>
        ))}
      </tbody>
    </Table>
  );
}
