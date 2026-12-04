import mongoose from "mongoose";
import { createModel } from "../db/database.js";

const allowedCategories = ["Snacks", "Meals", "Drinks", "Desserts", "Combos"];

const foodSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    category: { type: String, enum: allowedCategories, required: true },
    price: { type: Number, required: true, min: 1 },
    description: { type: String, default: "" },
    image: { type: String, default: "" },
    available: { type: Boolean, default: true },
    prepTime: { type: Number, default: 8, min: 1 },
    tags: { type: [String], default: [] },
    isVeg: { type: Boolean, default: true },
    spiceLevel: { type: String, default: "Mild" },
    calories: { type: Number, default: 250, min: 0 },
  },
  { timestamps: true }
);

function validateFood(data) {
  const name = String(data.name || "").trim();
  const category = String(data.category || "");
  const price = Number(data.price);
  const prepTime = Number(data.prepTime ?? 8);
  const calories = Number(data.calories ?? 250);

  if (!name) throw new Error("Food name is required");
  if (!allowedCategories.includes(category)) throw new Error("Invalid food category");
  if (Number.isNaN(price) || price < 1) throw new Error("Price must be at least 1");

  return {
    ...data,
    name,
    category,
    price,
    description: String(data.description || ""),
    image: String(data.image || ""),
    available: data.available !== undefined ? Boolean(data.available) : true,
    prepTime: Number.isNaN(prepTime) || prepTime < 1 ? 8 : prepTime,
    tags: Array.isArray(data.tags) ? data.tags : [],
    isVeg: data.isVeg !== undefined ? Boolean(data.isVeg) : true,
    spiceLevel: String(data.spiceLevel || "Mild"),
    calories: Number.isNaN(calories) || calories < 0 ? 0 : calories,
  };
}

export default createModel(mongoose.model("Food", foodSchema), "foods", validateFood);
