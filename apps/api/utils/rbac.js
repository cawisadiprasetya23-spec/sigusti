export function roleSlug(u) {
  return String(u?.role_slug || u?.role || u?.slug || "").toLowerCase();
}

export function isAdminLike(u) {
  const r = roleSlug(u);
  return ["admin", "superadmin", "pimpinan", "kepala_badan", "kepala-badan"].includes(r);
}