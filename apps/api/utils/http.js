// apps/api/utils/http.js
// Helper functions for HTTP request/response handling

/**
 * Convert value to null if it's empty, "null", "undefined", etc.
 */
export const toNull = (v) => {
  if (v === undefined || v === null) return null;
  if (typeof v === "string") {
    const s = v.trim();
    if (s === "" || s === "null" || s === "undefined") return null;
    return s;
  }
  return v;
};

/**
 * Convert value to integer or null
 */
export const toIntOrNull = (v) => {
  v = toNull(v);
  if (v === null) return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
};

/**
 * Standard success response
 */
export const ok = (res, data, message = null) => {
  const response = { success: true };
  if (data !== undefined) response.data = data;
  if (message) response.message = message;
  return res.json(response);
};

/**
 * Standard error response
 */
export const fail = (res, message, status = 500) => {
  return res.status(status).json({ success: false, message });
};
