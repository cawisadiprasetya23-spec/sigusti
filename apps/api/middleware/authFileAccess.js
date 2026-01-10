import jwt from "jsonwebtoken";

export function authenticateFileAccess(req, res, next) {
  const header = req.headers.authorization || "";
  const headerToken = header.startsWith("Bearer ") ? header.slice(7) : null;
  const queryToken = req.query.token || null;

  const token = headerToken || queryToken;
  if (!token) return res.status(401).json({ success: false, message: "Unauthorized" });

  const secret = process.env.JWT_SECRET || process.env.SECRET_KEY;
  if (!secret) {
    return res
      .status(500)
      .json({ success: false, message: "Server misconfigured (missing JWT secret)" });
  }

  try {
    const payload = jwt.verify(token, secret);
    req.user = {
      id: payload.id,
      username: payload.username,
      name: payload.name,
      role_id: payload.role_id,
      role_slug: payload.role_slug,
      role: payload.role,
      unit_id: payload.unit_id ?? null,
      unit_slug: payload.unit_slug ?? null,
    };
    next();
  } catch {
    return res.status(401).json({ success: false, message: "Token invalid" });
  }
}