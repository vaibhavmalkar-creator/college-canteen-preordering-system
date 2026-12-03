import { Router } from "express";
import Food from "../models/Food.js";
import Order from "../models/Order.js";
import { protect, adminOnly } from "../middleware/auth.js";

const router = Router();

const COUPONS = {
  CAMPUS10: { code: "CAMPUS10", label: "10% off (up to ₹50)", minSubtotal: 0, calc: (sub) => Math.min(50, Math.round(sub * 0.1)) },
  BREAK20: { code: "BREAK20", label: "₹20 off orders ₹100+", minSubtotal: 100, calc: () => 20 },
  COMBO15: { code: "COMBO15", label: "15% off orders ₹150+ (up to ₹60)", minSubtotal: 150, calc: (sub) => Math.min(60, Math.round(sub * 0.15)) },
};

router.get("/coupons", (_req, res) => {
  res.json(Object.values(COUPONS).map(({ code, label, minSubtotal }) => ({ code, label, minSubtotal })));
});

router.get("/queue-info", async (_req, res) => {
  const activeOrders = await Order.countDocuments({ status: { $in: ["PENDING", "ACCEPTED", "PREPARING"] } });
  res.json({ activeOrders, estimatedWaitMinutes: Math.max(5, activeOrders * 3 + 5) });
});

router.post("/", protect, async (req, res) => {
  try {
    const requested = req.body.items;
    if (!Array.isArray(requested) || !requested.length) {
      return res.status(400).json({ message: "Your cart is empty" });
    }
    const items = [];
    let subtotalAmount = 0;
    for (const entry of requested) {
      const quantity = Number(entry.quantity);
      if (!Number.isInteger(quantity) || quantity < 1 || quantity > 30) {
        return res.status(400).json({ message: "Invalid item quantity" });
      }
      const food = await Food.findById(entry.foodId);
      if (!food || !food.available) {
        return res.status(400).json({ message: `${food?.name || "A selected item"} is unavailable` });
      }
      items.push({ foodId: food._id, name: food.name, price: food.price, quantity });
      subtotalAmount += food.price * quantity;
    }

    let discountAmount = 0;
    const rawCode = String(req.body.couponCode || "").trim().toUpperCase();
    let couponCode = "";
    if (rawCode) {
      const rule = COUPONS[rawCode];
      if (!rule) return res.status(400).json({ message: "Invalid coupon code" });
      if (subtotalAmount < rule.minSubtotal) {
        return res.status(400).json({ message: `${rule.code} requires a minimum order of ₹${rule.minSubtotal}` });
      }
      discountAmount = Math.min(subtotalAmount - 1, rule.calc(subtotalAmount));
      couponCode = rule.code;
    }

    const totalAmount = Math.max(1, subtotalAmount - discountAmount);
    const orderNumber = `C${Date.now().toString().slice(-6)}`;
    const order = await Order.create({
      orderNumber,
      user: req.user._id,
      items,
      subtotalAmount,
      discountAmount,
      couponCode,
      totalAmount,
      note: String(req.body.note || "").slice(0, 300),
      pickupSlot: String(req.body.pickupSlot || "ASAP (10–15 mins)").slice(0, 60),
    });
    res.status(201).json({ order });
  } catch (e) {
    res.status(500).json({ message: "Could not place order" });
  }
});

router.get("/mine", protect, async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
  const active = await Order.find({ status: { $in: ["PENDING", "ACCEPTED", "PREPARING", "READY"] } })
    .sort({ createdAt: 1 })
    .select("_id");
  res.json(
    orders.map((o) => ({
      ...o.toObject(),
      queueAhead: Math.max(0, active.findIndex((x) => String(x._id) === String(o._id))),
    }))
  );
});

router.patch("/:id/cancel", protect, async (req, res) => {
  const order = await Order.findOne({ _id: req.params.id, user: req.user._id });
  if (!order) return res.status(404).json({ message: "Order not found" });
  if (order.status !== "PENDING") return res.status(400).json({ message: "Only pending orders can be cancelled" });
  order.status = "CANCELLED";
  await order.save();
  res.json(order);
});

router.post("/:id/rate", protect, async (req, res) => {
  const order = await Order.findOne({ _id: req.params.id, user: req.user._id });
  if (!order) return res.status(404).json({ message: "Order not found" });
  if (order.status !== "COMPLETED") {
    return res.status(400).json({ message: "You can rate orders after they are completed" });
  }
  const rating = Number(req.body.rating);
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return res.status(400).json({ message: "Rating must be between 1 and 5" });
  }
  order.rating = rating;
  order.review = String(req.body.review || "").trim().slice(0, 300);
  await order.save();
  res.json(order);
});

router.get("/", protect, adminOnly, async (_req, res) => {
  const orders = await Order.find().populate("user", "name email").sort({ createdAt: -1 }).limit(100);
  res.json(orders);
});

router.patch("/:id/status", protect, adminOnly, async (req, res) => {
  const allowed = { PENDING: ["ACCEPTED", "REJECTED"], ACCEPTED: ["PREPARING"], PREPARING: ["READY"], READY: ["COMPLETED"] };
  const order = await Order.findById(req.params.id);
  if (!order) return res.status(404).json({ message: "Order not found" });
  if (!allowed[order.status]?.includes(req.body.status)) {
    return res.status(400).json({ message: "Invalid order status transition" });
  }
  order.status = req.body.status;
  await order.save();
  res.json(order);
});

router.get("/stats/summary", protect, adminOnly, async (_req, res) => {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const today = await Order.find({ createdAt: { $gte: start } });
  const allOrders = await Order.find({});
  const rated = allOrders.filter((o) => typeof o.rating === "number" && o.rating >= 1);
  const avgRating = rated.length ? Number((rated.reduce((s, o) => s + o.rating, 0) / rated.length).toFixed(1)) : null;

  const itemCounts = new Map();
  for (const o of today) {
    if (o.status === "REJECTED" || o.status === "CANCELLED") continue;
    for (const item of o.items || []) {
      itemCounts.set(item.name, (itemCounts.get(item.name) || 0) + (item.quantity || 0));
    }
  }
  const topItems = [...itemCounts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4)
    .map(([name, quantity]) => ({ name, quantity }));

  res.json({
    todayOrders: today.length,
    pendingOrders: today.filter((o) => o.status === "PENDING").length,
    completed: today.filter((o) => o.status === "COMPLETED").length,
    todaySales: today.filter((o) => o.status === "COMPLETED").reduce((s, o) => s + o.totalAmount, 0),
    avgRating,
    ratingCount: rated.length,
    topItems,
  });
});

export default router;
