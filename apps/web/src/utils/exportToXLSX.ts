// apps/web/src/utils/exportToXLSX.ts
import * as XLSX from "xlsx";

export function exportToXLSX(
  filename: string,
  rows: Record<string, any>[]
) {
  if (!rows || rows.length === 0) {
    rows = [{ keterangan: "Tidak ada data" }];
  }

  const worksheet = XLSX.utils.json_to_sheet(rows);

  const keys = Object.keys(rows[0]);
  const range = XLSX.utils.decode_range(worksheet["!ref"] || "A1:A1");

  const colWidths = keys.map((key, colIdx) => {
    const headerCellRef = XLSX.utils.encode_cell({ r: 0, c: colIdx });
    const cell = worksheet[headerCellRef] || {};
    cell.v = cell.v || key;
    cell.s = {
      font: { bold: true },
      alignment: { horizontal: "center", vertical: "center" },
      fill: { fgColor: { rgb: "FFEFEFEF" } },
      border: {
        top: { style: "thin", color: { rgb: "FFCCCCCC" } },
        bottom: { style: "thin", color: { rgb: "FFCCCCCC" } },
        left: { style: "thin", color: { rgb: "FFCCCCCC" } },
        right: { style: "thin", color: { rgb: "FFCCCCCC" } },
      },
    };
    worksheet[headerCellRef] = cell;

    const maxLength = Math.max(
      String(key).length,
      ...rows.map((row) => String(row[key] ?? "").length)
    );

    return { wch: maxLength + 2 };
  });

  worksheet["!cols"] = colWidths;

  for (let r = range.s.r + 1; r <= range.e.r; r++) {
    for (let c = range.s.c; c <= range.e.c; c++) {
      const cellRef = XLSX.utils.encode_cell({ r, c });
      const cell = worksheet[cellRef];
      if (!cell) continue;

      cell.s = {
        ...cell.s,
        alignment: {
          vertical: "top",
          wrapText: true,
        },
        border: {
          top: { style: "thin", color: { rgb: "FFDDDDDD" } },
          bottom: { style: "thin", color: { rgb: "FFDDDDDD" } },
          left: { style: "thin", color: { rgb: "FFDDDDDD" } },
          right: { style: "thin", color: { rgb: "FFDDDDDD" } },
        },
      };

      worksheet[cellRef] = cell;
    }
  }

  (worksheet as any)["!freeze"] = { xSplit: 0, ySplit: 1 };

  (worksheet as any)["!autofilter"] = {
    ref: XLSX.utils.encode_range(range),
  };

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Surat Masuk");

  const wbout = XLSX.write(workbook, {
    bookType: "xlsx",
    type: "array",
  });

  const blob = new Blob([wbout], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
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
