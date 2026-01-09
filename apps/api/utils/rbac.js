// apps/api/utils/rbac.js
// Helper functions for Role-Based Access Control

/**
 * Check if user has admin-like role
 */
export const isAdminRole = (user) => {
  const role = (user?.role || user?.role_name || user?.role_slug || "").toLowerCase();
  return ["admin", "superadmin", "kepala_badan", "pimpinan", "kepala-badan"].includes(role);
};

/**
 * Check if user is Kepala Badan
 */
export const isKepalaBadan = (user) => {
  const role = (user?.role || user?.role_slug || "").toLowerCase();
  return role === "kepala-badan" || role === "kepala_badan";
};

/**
 * Get normalized role slug
 */
export const getRoleSlug = (user) => {
  return user?.role_slug || user?.role || "";
};
