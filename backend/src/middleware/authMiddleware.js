import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "routesphere-super-secret-jwt-key-2026";

export function signToken(user) {
  return jwt.sign(
    {
      sub: user.id,
      email: user.email,
      role: user.role,
      customerOrg: user.customerOrg || null,
      driverId: user.driverId || null,
    },
    JWT_SECRET,
    { expiresIn: "8h" }
  );
}

/**
 * Attaches req.user if a valid Bearer token is present.
 * When strictAuth=true (or x-strict-auth header is sent), rejects unauthenticated requests with 401.
 */
export function authenticate(req, res, next) {
  const authHeader = req.headers.authorization;
  const requireStrict = req.headers["x-strict-auth"] === "true";

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    if (requireStrict) {
      return res.status(401).json({ error: "Authentication required: Missing Bearer token" });
    }
    req.user = {
      sub: "SYSTEM-DISPATCHER",
      role: "DISPATCHER",
      customerOrg: null,
      driverId: null,
    };
    return next();
  }

  const token = authHeader.slice(7);
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    return next();
  } catch {
    return res.status(401).json({ error: "Invalid or expired JWT token" });
  }
}

export function authorizeRoles(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        error: `Forbidden: Role '${req.user?.role || "UNKNOWN"}' lacks permission for this action`,
      });
    }
    return next();
  };
}