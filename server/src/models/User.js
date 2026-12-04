import mongoose from "mongoose";
import { createModel } from "../db/database.js";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true },
    role: { type: String, enum: ["STUDENT", "ADMIN"], default: "STUDENT" },
  },
  { timestamps: true }
);

function validateUser(data, existingUsers, ignoreId = null) {
  const name = String(data.name || "").trim();
  const email = String(data.email || "").trim().toLowerCase();
  const password = String(data.password || "");
  const role = data.role || "STUDENT";

  if (!name || !email || !password) {
    throw new Error("Name, email, and password are required");
  }
  if (role !== "STUDENT" && role !== "ADMIN") {
    throw new Error("Invalid user role");
  }
  const duplicate = existingUsers.find(
    (u) => u.email === email && String(u._id) !== String(ignoreId)
  );
  if (duplicate) {
    throw new Error("An account with this email already exists");
  }

  return { ...data, name, email, password, role };
}

export default createModel(mongoose.model("User", userSchema), "users", validateUser);
