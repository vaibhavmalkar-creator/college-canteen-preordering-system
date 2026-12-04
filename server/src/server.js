import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { connectDB, isLocalMode } from "./db/database.js";
import authRoutes from "./routes/auth.js";
import foodRoutes from "./routes/foods.js";
import orderRoutes from "./routes/orders.js";

dotenv.config();

const app = express();
const port = process.env.PORT || 5000;

// Allow requests from the React frontend.
app.use(cors({ origin: process.env.CLIENT_ORIGIN || "http://localhost:5173" }));
app.use(express.json({ limit: "1mb" }));

// Health check endpoint to verify server and database mode.
app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    service: "CampusBite API",
    db: isLocalMode() ? "local-json" : "mongodb",
  });
});

// Main API routes.
app.use("/api/auth", authRoutes);
app.use("/api/foods", foodRoutes);
app.use("/api/orders", orderRoutes);

// Catch unexpected server errors.
app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ message: "Internal server error" });
});

connectDB()
  .then(() => {
    app.listen(port, () => {
      console.log(`CampusBite API running on http://localhost:${port}`);
    });
  })
  .catch((err) => {
    console.error("Database connection failed:", err.message);
    process.exit(1);
  });
