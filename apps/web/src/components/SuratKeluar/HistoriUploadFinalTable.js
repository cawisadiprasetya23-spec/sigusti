"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { Table, Button } from "react-bootstrap";
import * as XLSX from "xlsx";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE || "http://localhost:5000";


export default function HistoriUploadFinalTable() {
  const { data: session } = useSession();
  const token = session?.backendToken;

  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const fetchData = async () => {
    if (!token) return;

    try {
      const res = await fetch(`${API_BASE}/api/surat-keluar/histori-upload-final`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const json = await res.json();
      if (json.success) setData(json.data);
    } catch (err) {
      console.error("FETCH ERROR:", err);
    } finally {
      setLoading(false);
    }
  };

const handleExport = () => {
  if (!data.length) {
    alert("Tidak ada data untuk diekspor");
    return;
  }

  const header = [
    "Perihal",
    "Nomor Surat",
    "File Final",
    "Lampiran",
    "Diunggah Oleh",
    "Waktu Upload",
  ];

  const rows = data.map((item) => [
    item.perihal,
    item.nomor_surat,
    item.file_final_pdf ? "Ada" : "-",
    item.file_lampiran ? "Ada" : "-",
    item.uploaded_by || "-",
    item.uploaded_at
      ? new Date(item.uploaded_at.replace(" ", "T")).toLocaleString()
      : "-",
  ]);

  const csvContent =
    "data:text/csv;charset=utf-8," +
    [header, ...rows].map((r) => r.join(",")).join("\n");

  const encodedUri = encodeURI(csvContent);
  const link = document.createElement("a");
  link.setAttribute("href", encodedUri);
  link.setAttribute("download", "histori_upload_final.csv");
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

const handleExportXLS = () => {
  if (!Array.isArray(data) || data.length === 0) {
    alert("Tidak ada data untuk diekspor");
    return;
  }

  // 1. Siapkan data
  const rows = data.map((item) => ({
    Perihal: item.perihal,
    Nomor_Surat: item.nomor_surat,
    File_Final: item.file_final_pdf ? "Ada" : "-",
    Lampiran: item.file_lampiran ? "Ada" : "-",
    Diunggah_Oleh: item.uploaded_by || "-",
    Waktu_Upload: item.uploaded_at
      ? new Date(item.uploaded_at.replace(" ", "T")).toLocaleString()
      : "-",
  }));

  // 2. Buat worksheet kosong
  const worksheet = XLSX.utils.aoa_to_sheet([]);

  // 3. Kop Surat BKPSDM (merge cell)
const kop = [
  ["PEMERINTAH KABUPATEN TOLITOLI"],
  ["BADAN KEPEGAWAIAN DAN PENGEMBANGAN SUMBER DAYA MANUSIA"],
  ["Jl. Hi. Mallu No. 17, Kel. Tuweley, Tolitoli, Sulawesi Tengah"],
  [""],
  ["LAPORAN HISTORI UPLOAD SURAT FINAL"],
  [""],
];


  XLSX.utils.sheet_add_aoa(worksheet, kop, { origin: "A1" });

  // Merge kop surat
  worksheet["!merges"] = [
    { s: { r: 0, c: 0 }, e: { r: 0, c: 5 } },
    { s: { r: 1, c: 0 }, e: { r: 1, c: 5 } },
    { s: { r: 2, c: 0 }, e: { r: 2, c: 5 } },
    { s: { r: 4, c: 0 }, e: { r: 4, c: 5 } }, // ← judul laporan
  ];

worksheet["A5"].s = {
  font: { bold: true, sz: 14 },
  alignment: { horizontal: "center" },
};

  // Styling kop surat
  for (let i = 0; i <= 4; i++) {
    const cell = worksheet[`A${i + 1}`];
    if (cell) {
      cell.s = {
        font: { bold: true, sz: i === 4 ? 14 : 12 },
        alignment: { horizontal: "center" },
      };
    }
  }

  // 4. Tambahkan header tabel
  const header = Object.keys(rows[0]);
  XLSX.utils.sheet_add_aoa(worksheet, [header], { origin: "A7" });

  // 5. Tambahkan data tabel
  XLSX.utils.sheet_add_json(worksheet, rows, {
    origin: "A8",
    skipHeader: true,
  });

  // 6. Styling header tabel (warna biru BKPSDM)
  header.forEach((key, index) => {
    const cellAddress = XLSX.utils.encode_cell({ r: 6, c: index });
    worksheet[cellAddress].s = {
      font: { bold: true, color: { rgb: "FFFFFF" } },
      fill: { fgColor: { rgb: "1F4E78" } },
      alignment: { horizontal: "center", vertical: "center" },
      border: {
        top: { style: "thin" },
        bottom: { style: "thin" },
        left: { style: "thin" },
        right: { style: "thin" },
      },
    };
  });

  // 7. Styling seluruh sel tabel
  const range = XLSX.utils.decode_range(worksheet["!ref"]);
  for (let R = 7; R <= range.e.r; R++) {
    for (let C = 0; C <= range.e.c; C++) {
      const cellAddress = XLSX.utils.encode_cell({ r: R, c: C });
      const cell = worksheet[cellAddress];
      if (!cell) continue;

      cell.s = {
        alignment: { vertical: "center" },
        border: {
          top: { style: "thin" },
          bottom: { style: "thin" },
          left: { style: "thin" },
          right: { style: "thin" },
        },
      };
    }
  }

  // 8. Auto column width
  worksheet["!cols"] = header.map((key) => ({
    wch: Math.max(key.length, ...rows.map((r) => String(r[key]).length)) + 2,
  }));

  // 9. Freeze header
  worksheet["!freeze"] = { xSplit: 0, ySplit: 7 };

  // 10. Footer otomatis
  const footerRow = range.e.r + 3;
  const footerText = `Dicetak oleh: ${session?.user?.username || "User"} pada ${new Date().toLocaleString()}`;
  XLSX.utils.sheet_add_aoa(worksheet, [[footerText]], { origin: `A${footerRow}` });

  worksheet[`A${footerRow}`].s = {
    font: { italic: true, sz: 10 },
  };

  // 11. Simpan file
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Histori Upload Final");

  XLSX.writeFile(workbook, "histori_upload_final_premium.xlsx");
};



  useEffect(() => {
    fetchData();
  }, [token]);

  return (
    <>
      <div className="d-flex justify-content-between mb-3">
        <h4>Histori Upload Surat Final</h4>

        <Button variant="success" size="sm" onClick={handleExportXLS}>
          Export XLS
        </Button>
      </div>

      <Table hover>
        <thead>
          <tr>
            <th>Perihal</th>
            <th>Nomor Surat</th>
            <th>File Final</th>
            <th>Lampiran</th>
            <th>Diunggah Oleh</th>
            <th>Waktu</th>
            <th>Aksi</th>
          </tr>
        </thead>

        <tbody>
          {loading && (
            <tr>
              <td colSpan="7" className="text-center py-4 text-muted">
                Memuat...
              </td>
            </tr>
          )}

          {!loading && data.length === 0 && (
            <tr>
              <td colSpan="7" className="text-center py-4 text-muted">
                Belum ada histori upload final
              </td>
            </tr>
          )}

          {data.map((item) => (
            <tr key={item.id}>
              <td>{item.perihal}</td>
              <td>{item.nomor_surat}</td>
              <td>{item.file_final_pdf ? "Ada" : "-"}</td>
              <td>{item.file_lampiran ? "Ada" : "-"}</td>
              <td>{item.uploaded_by || "-"}</td>
              <td>{item.uploaded_at ? new Date(item.uploaded_at.replace(" ", "T")).toLocaleString() : "-"}</td>
              <td>
                {item.file_final_pdf && (
                  <Button
                    size="sm"
                    variant="info"
                    className="me-2"
                    onClick={() =>
                      window.open(`${API_BASE}/uploads/${item.file_final_pdf}`, "_blank")
                    }
                  >
                    Lihat Final
                  </Button>
                )}

                {item.file_lampiran && (
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() =>
                      window.open(`${API_BASE}/uploads/${item.file_lampiran}`, "_blank")
                    }
                  >
                    Lihat Lampiran
                  </Button>
                )}
                <Button variant="success" size="sm" className="me-2" onClick={handleExport}>
                  Export CSV
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </Table>
    </>
  );
}
