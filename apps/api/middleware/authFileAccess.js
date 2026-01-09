// apps/api/middleware/authFileAccess.js
// Middleware for authenticating file access requests
// Supports both Authorization header and query token parameter
import jwt from "jsonwebtoken";

/**
 * Authenticate file access with token from header or query
 * Normalizes req.user to match format from authenticate middleware
 */
export function authenticateFileAccess(req, res, next) {
  // 1) Try to get token from Authorization header
  const header = req.headers.authorization || "";
  const headerToken = header.startsWith("Bearer ") ? header.slice(7) : null;

  // 2) Try to get token from query parameter
  const queryToken = req.query.token;

  const token = headerToken || queryToken;

  if (!token) {
    return res.status(401).json({ success: false, message: "Unauthorized" });
  }

  try {
    const secret = process.env.JWT_SECRET || process.env.SECRET_KEY;
    if (!secret) {
      return res
        .status(500)
        .json({ success: false, message: "Server misconfigured (missing JWT secret)" });
    }

    const decoded = jwt.verify(token, secret);
    
    // Normalize req.user format to match authenticate middleware
    req.user = {
      id: decoded.id,
      username: decoded.username,
      name: decoded.name,
      role_id: decoded.role_id,
      role_slug: decoded.role_slug,
      role: decoded.role,
      unit_id: decoded.unit_id ?? null,
      unit_slug: decoded.unit_slug ?? null,
    };

    next();
  } catch (err) {
    return res.status(401).json({ success: false, message: "Unauthorized" });
  }
}

/**
 * Validate filename to prevent path traversal attacks
 */
export function isSafeFilename(name) {
  if (!name) return false;
  if (name.includes("..")) return false;
  if (name.includes("/") || name.includes("\\")) return false;
  return true;
}
