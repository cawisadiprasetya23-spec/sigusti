// apps/web/src/utils/exportToCSV.ts
export function exportToCSV(
  filename: string,
  headers: string[],
  rows: (string | number | null | undefined)[][]
) {
  const normalizedRows = rows.map((row) =>
    row.map((cell) =>
      cell === null || cell === undefined ? "" : String(cell)
    )
  );

  const csvContent =
    "data:text/csv;charset=utf-8," +
    [headers, ...normalizedRows].map((r) => r.join(",")).join("\n");

  const encodedUri = encodeURI(csvContent);
  const link = document.createElement("a");
  link.setAttribute("href", encodedUri);
  link.setAttribute("download", filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
