// apps/web/src/utils/exportToXLSX.js
import * as XLSX from "xlsx";

export function exportToXLSX(filename, rows) {
  if (!rows || rows.length === 0) {
    rows = [{ keterangan: "Tidak ada data" }];
  }

  const worksheet = XLSX.utils.json_to_sheet(rows);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Data");

  const wbout = XLSX.write(workbook, {
    bookType: "xlsx",
    type: "array",
  });

  const blob = new Blob([wbout], {
    type: "application/octet-stream",
  });

  setTimeout(() => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, 0);
}
