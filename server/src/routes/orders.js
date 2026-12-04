import { Router } from "express";
import Food from "../models/Food.js";
import Order from "../models/Order.js";
import User from "../models/User.js";
import { protect, adminOnly } from "../middleware/auth.js";

const router = Router();

const COUPON_LIST = [
  { code: "CAMPUS10", label: "10% off (up to ₹50)", minSubtotal: 0, type: "percent", value: 10, maxDiscount: 50 },
  { code: "BREAK20", label: "₹20 off orders ₹100+", minSubtotal: 100, type: "flat", value: 20, maxDiscount: 20 },
  { code: "COMBO15", label: "15% off orders ₹150+ (up to ₹60)", minSubtotal: 150, type: "percent", value: 15, maxDiscount: 60 },
];

// Calculate coupon discount safely on the server from COUPON_LIST rules.
function calculateCouponDiscount(rawCode, subtotal) {
  const code = String(rawCode || "").trim().toUpperCase();
  if (!code) {
    return { couponCode: "", discountAmount: 0 };
  }

  const rule = COUPON_LIST.find((c) => c.code === code);
  if (!rule) {
    throw new Error("Invalid coupon code");
  }
  if (subtotal < rule.minSubtotal) {
    throw new Error(`${rule.code} requires a minimum order of ₹${rule.minSubtotal}`);
  }

  let discount = rule.value;
  if (rule.type === "percent") {
    discount = Math.min(rule.maxDiscount, Math.round((subtotal * rule.value) / 100));
  }

  // Keep final payable amount at least ₹1.
  const safeDiscount = Math.min(subtotal - 1, discount);
  return { couponCode: code, discountAmount: safeDiscount };
}

// GET /api/orders/coupons - List available campus promo codes.
router.get("/coupons", (_req, res) => {
  res.json(COUPON_LIST);
});

// GET /api/orders/queue-info - Show active kitchen queue count and estimated wait.
router.get("/queue-info", async (_req, res) => {
  const activeOrders = await Order.countDocuments({
    status: { $in: ["PENDING", "ACCEPTED", "PREPARING"] },
  });
  const estimatedWaitMinutes = Math.max(5, activeOrders * 3 + 5);
  res.json({ activeOrders, estimatedWaitMinutes });
});

// POST /api/orders - Place a new order using current database prices.
router.post("/", protect, async (req, res) => {
  try {
    const requestedItems = req.body.items;
    if (!Array.isArray(requestedItems) || requestedItems.length === 0) {
      return res.status(400).json({ message: "Your cart is empty" });
    }

    const orderItems = [];
    let subtotalAmount = 0;

    for (const entry of requestedItems) {
      const quantity = Number(entry.quantity);
      if (!Number.isInteger(quantity) || quantity < 1 || quantity > 30) {
        return res.status(400).json({ message: "Invalid item quantity" });
      }

      const food = await Food.findById(entry.foodId);
      if (!food || !food.available) {
        const itemName = food ? food.name : "A selected item";
        return res.status(400).json({ message: `${itemName} is unavailable` });
      }

      orderItems.push({
        foodId: food._id,
        name: food.name,
        price: food.price,
        quantity,
      });
      subtotalAmount += food.price * quantity;
    }

    let couponResult;
    try {
      couponResult = calculateCouponDiscount(req.body.couponCode, subtotalAmount);
    } catch (couponErr) {
      return res.status(400).json({ message: couponErr.message });
    }

    const totalAmount = Math.max(1, subtotalAmount - couponResult.discountAmount);
    const orderNumber = `C${Date.now().toString().slice(-6)}`;

    const order = await Order.create({
      orderNumber,
      user: req.user._id,
      items: orderItems,
      subtotalAmount,
      discountAmount: couponResult.discountAmount,
      couponCode: couponResult.couponCode,
      totalAmount,
      note: String(req.body.note || "").slice(0, 300),
      pickupSlot: String(req.body.pickupSlot || "ASAP (10–15 mins)").slice(0, 60),
    });

    res.status(201).json({ order });
  } catch {
    res.status(500).json({ message: "Could not place order" });
  }
});

// GET /api/orders/mine - Get the logged-in student's orders with queue position.
router.get("/mine", protect, async (req, res) => {
  const myOrders = await Order.find({ user: req.user._id });
  myOrders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  const activeOrders = await Order.find({
    status: { $in: ["PENDING", "ACCEPTED", "PREPARING", "READY"] },
  });
  activeOrders.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));

  const result = myOrders.map((order) => {
    const position = activeOrders.findIndex((x) => String(x._id) === String(order._id));
    return {
      ...order,
      queueAhead: position > 0 ? position : 0,
    };
  });

  res.json(result);
});

// PATCH /api/orders/:id/cancel - Allow a student to cancel their PENDING order.
router.patch("/:id/cancel", protect, async (req, res) => {
  const order = await Order.findOne({ _id: req.params.id, user: req.user._id });
  if (!order) {
    return res.status(404).json({ message: "Order not found" });
  }
  if (order.status !== "PENDING") {
    return res.status(400).json({ message: "Only pending orders can be cancelled" });
  }

  const updated = await Order.findByIdAndUpdate(order._id, { status: "CANCELLED" });
  res.json(updated);
});

// POST /api/orders/:id/rate - Allow a student to rate a COMPLETED order.
router.post("/:id/rate", protect, async (req, res) => {
  const order = await Order.findOne({ _id: req.params.id, user: req.user._id });
  if (!order) {
    return res.status(404).json({ message: "Order not found" });
  }
  if (order.status !== "COMPLETED") {
    return res.status(400).json({ message: "You can rate orders after they are completed" });
  }

  const rating = Number(req.body.rating);
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return res.status(400).json({ message: "Rating must be between 1 and 5" });
  }

  const updated = await Order.findByIdAndUpdate(order._id, {
    rating,
    review: String(req.body.review || "").trim().slice(0, 300),
  });
  res.json(updated);
});

// GET /api/orders - Admin views the latest 100 orders with student name and email.
router.get("/", protect, adminOnly, async (_req, res) => {
  const orders = await Order.find();
  orders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  const recentOrders = orders.slice(0, 100);

  const users = await User.find();
  const userById = new Map();
  for (const user of users) {
    userById.set(String(user._id), { _id: user._id, name: user.name, email: user.email });
  }

  const populated = recentOrders.map((order) => ({
    ...order,
    user: userById.get(String(order.user)) || null,
  }));

  res.json(populated);
});

// PATCH /api/orders/:id/status - Admin moves an order to the next kitchen status.
router.patch("/:id/status", protect, adminOnly, async (req, res) => {
  const nextStatusMap = {
    PENDING: ["ACCEPTED", "REJECTED"],
    ACCEPTED: ["PREPARING"],
    PREPARING: ["READY"],
    READY: ["COMPLETED"],
  };

  const order = await Order.findById(req.params.id);
  if (!order) {
    return res.status(404).json({ message: "Order not found" });
  }

  const allowedNext = nextStatusMap[order.status] || [];
  if (!allowedNext.includes(req.body.status)) {
    return res.status(400).json({ message: "Invalid order status transition" });
  }

  const updated = await Order.findByIdAndUpdate(order._id, { status: req.body.status });
  res.json(updated);
});

// GET /api/orders/stats/summary - Admin dashboard summary (today's orders, sales, ratings, top items).
router.get("/stats/summary", protect, adminOnly, async (_req, res) => {
  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);

  const allOrders = await Order.find();
  const todayOrders = allOrders.filter((o) => new Date(o.createdAt) >= startOfDay);

  let pendingOrders = 0;
  let completed = 0;
  let todaySales = 0;
  const itemCounts = new Map();

  for (const order of todayOrders) {
    if (order.status === "PENDING") pendingOrders += 1;
    if (order.status === "COMPLETED") {
      completed += 1;
      todaySales += order.totalAmount || 0;
    }
    if (order.status !== "REJECTED" && order.status !== "CANCELLED") {
      for (const item of order.items || []) {
        const prev = itemCounts.get(item.name) || 0;
        itemCounts.set(item.name, prev + (item.quantity || 0));
      }
    }
  }

  const ratedOrders = allOrders.filter((o) => typeof o.rating === "number" && o.rating >= 1);
  let avgRating = null;
  if (ratedOrders.length > 0) {
    const ratingSum = ratedOrders.reduce((sum, o) => sum + o.rating, 0);
    avgRating = Number((ratingSum / ratedOrders.length).toFixed(1));
  }

  const topItems = [...itemCounts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4)
    .map(([name, quantity]) => ({ name, quantity }));

  res.json({
    todayOrders: todayOrders.length,
    pendingOrders,
    completed,
    todaySales,
    avgRating,
    ratingCount: ratedOrders.length,
    topItems,
  });
});

export default router;
