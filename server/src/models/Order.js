import mongoose from "mongoose";
import { createModel } from "../db/database.js";

const allowedStatuses = ["PENDING", "ACCEPTED", "PREPARING", "READY", "COMPLETED", "REJECTED", "CANCELLED"];

const orderSchema = new mongoose.Schema(
  {
    orderNumber: { type: String, unique: true, required: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    items: [{ foodId: { type: mongoose.Schema.Types.ObjectId, ref: "Food" }, name: String, price: Number, quantity: Number }],
    subtotalAmount: { type: Number },
    discountAmount: { type: Number, default: 0 },
    couponCode: { type: String, default: "" },
    totalAmount: { type: Number, required: true },
    note: { type: String, default: "" },
    pickupSlot: { type: String, default: "ASAP (10–15 mins)" },
    status: { type: String, enum: allowedStatuses, default: "PENDING" },
    rating: { type: Number, min: 1, max: 5 },
    review: { type: String, default: "" },
  },
  { timestamps: true }
);

function validateOrder(data) {
  const status = data.status || "PENDING";
  if (!data.orderNumber || !data.user) {
    throw new Error("Order number and user are required");
  }
  if (!allowedStatuses.includes(status)) {
    throw new Error("Invalid order status");
  }

  return {
    ...data,
    discountAmount: Number(data.discountAmount || 0),
    couponCode: String(data.couponCode || ""),
    totalAmount: Number(data.totalAmount),
    note: String(data.note || ""),
    pickupSlot: String(data.pickupSlot || "ASAP (10–15 mins)"),
    status,
    review: String(data.review || ""),
  };
}

export default createModel(mongoose.model("Order", orderSchema), "orders", validateOrder);
