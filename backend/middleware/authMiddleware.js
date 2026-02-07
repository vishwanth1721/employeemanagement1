const jwt = require("jsonwebtoken");
const SECRET = "my_secret_key";

function verifyToken(req, res, next) {
  const auth = req.headers.authorization || req.headers.Authorization;
  if (!auth) return res.status(401).json({ message: "No token provided" });

  const parts = auth.split(" ");
  if (parts.length !== 2 || parts[0] !== "Bearer")
    return res.status(401).json({ message: "Invalid token format" });

  const token = parts[1];
  try {
    const payload = jwt.verify(token, SECRET);
    req.user = payload; // { id, role, iat, exp }
    next();
  } catch (err) {
    return res.status(401).json({ message: "Invalid or expired token" });
  }
}

function requireRole(...allowed) {
  return (req, res, next) => {
    if (!req.user) return res.status(401).json({ message: "Unauthorized" });
    const userRole = (req.user.role || "").toString();
    const allowedLower = allowed.map(a => a.toString().toLowerCase());
    if (allowedLower.includes(userRole.toLowerCase())) return next();
    return res.status(403).json({ message: "Forbidden" });
  };
}

module.exports = { verifyToken, requireRole };
