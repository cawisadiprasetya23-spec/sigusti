export function suratMasukFileUrl(filename) {
  if (!filename) return null;
  const apiBase = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000";
  return `${apiBase}/uploads/${encodeURIComponent(filename)}`;
}