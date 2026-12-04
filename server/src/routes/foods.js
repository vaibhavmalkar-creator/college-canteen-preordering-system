import { Router } from "express";
import Food from "../models/Food.js";
import { protect, adminOnly } from "../middleware/auth.js";

const router = Router();

// GET /api/foods - Return available menu items (or all items if ?all=true).
router.get("/", async (req, res) => {
  const filter = req.query.all === "true" ? {} : { available: true };
  const foods = await Food.find(filter);

  foods.sort((a, b) => {
    const catCompare = a.category.localeCompare(b.category);
    if (catCompare !== 0) return catCompare;
    return a.name.localeCompare(b.name);
  });

  res.json(foods);
});

// POST /api/foods - Admin adds a new dish to the menu.
router.post("/", protect, adminOnly, async (req, res) => {
  try {
    const food = await Food.create(req.body);
    res.status(201).json(food);
  } catch (err) {
    res.status(400).json({ message: err.message || "Invalid food item" });
  }
});

// PUT /api/foods/:id - Admin edits an existing dish or toggles availability.
router.put("/:id", protect, adminOnly, async (req, res) => {
  try {
    const food = await Food.findByIdAndUpdate(req.params.id, req.body);
    if (!food) {
      return res.status(404).json({ message: "Food item not found" });
    }
    res.json(food);
  } catch (err) {
    res.status(400).json({ message: err.message || "Update failed" });
  }
});

// DELETE /api/foods/:id - Admin removes a dish from the menu.
router.delete("/:id", protect, adminOnly, async (req, res) => {
  const food = await Food.findByIdAndDelete(req.params.id);
  if (!food) {
    return res.status(404).json({ message: "Food item not found" });
  }
  res.json({ message: "Food item deleted" });
});

export default router;
