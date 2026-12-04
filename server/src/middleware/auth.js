import jwt from "jsonwebtoken";
import User from "../models/User.js";

function getJwtSecret() {
  return process.env.JWT_SECRET || "development_secret_change_me";
}

// Verify the JWT token from the Authorization header and attach req.user.
export async function protect(req, res, next) {
  try {
    const authHeader = req.headers.authorization || "";
    if (!authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ message: "Please log in" });
    }

    const token = authHeader.slice(7);
    const decoded = jwt.verify(token, getJwtSecret());
    const user = await User.findById(decoded.id);

    if (!user) {
      return res.status(401).json({ message: "Account not found" });
    }

    // Remove the hashed password before passing user info to route handlers.
    const safeUser = { ...user };
    delete safeUser.password;
    req.user = safeUser;
    next();
  } catch {
    return res.status(401).json({ message: "Invalid or expired session" });
  }
}

// Allow only ADMIN users to access admin endpoints.
export function adminOnly(req, res, next) {
  if (!req.user || req.user.role !== "ADMIN") {
    return res.status(403).json({ message: "Admin access required" });
  }
  next();
}
