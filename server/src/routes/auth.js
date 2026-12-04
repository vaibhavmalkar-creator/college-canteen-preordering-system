import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";

const router = Router();

function createToken(userId) {
  const secret = process.env.JWT_SECRET || "development_secret_change_me";
  return jwt.sign({ id: userId }, secret, { expiresIn: "7d" });
}

function formatUserResponse(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
  };
}

// POST /api/auth/register - Register a new student account.
router.post("/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !name.trim() || !email || !password || password.length < 6) {
      return res.status(400).json({
        message: "Name, valid email and password (6+ characters) are required",
      });
    }

    const cleanEmail = email.trim().toLowerCase();
    const existingUser = await User.findOne({ email: cleanEmail });
    if (existingUser) {
      return res.status(409).json({ message: "An account with this email already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = await User.create({
      name: name.trim(),
      email: cleanEmail,
      password: hashedPassword,
      role: "STUDENT",
    });

    res.status(201).json({
      token: createToken(newUser._id),
      user: formatUserResponse(newUser),
    });
  } catch (err) {
    res.status(500).json({ message: "Registration failed" });
  }
});

// POST /api/auth/login - Log in an existing student or admin.
router.post("/login", async (req, res) => {
  try {
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ message: "Incorrect email or password" });
    }

    const passwordMatches = await bcrypt.compare(password, user.password);
    if (!passwordMatches) {
      return res.status(401).json({ message: "Incorrect email or password" });
    }

    // If the login page sent a selected role tab (STUDENT or ADMIN), verify it matches.
    const selectedRole = req.body.role;
    if (selectedRole && user.role !== selectedRole) {
      const label = selectedRole === "ADMIN" ? "Admin" : "Student";
      return res.status(403).json({
        message: `This account cannot log in under ${label} Login. Please switch login option.`,
      });
    }

    res.json({
      token: createToken(user._id),
      user: formatUserResponse(user),
    });
  } catch {
    res.status(500).json({ message: "Login failed" });
  }
});

export default router;
