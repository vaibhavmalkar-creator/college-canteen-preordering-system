import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ShoppingBag, Trash2, Plus, Minus, Tag, ArrowRight, CheckCircle2 } from "lucide-react";
import api from "../api";
import { IMG_FALLBACK, PICKUP_SLOTS, formatPrice } from "../data/menuData";

function getDiscountPreview(coupons, code, subtotal) {
  const rule = coupons.find((c) => c.code === code);
  if (!rule || subtotal <= 0 || subtotal < rule.minSubtotal) return 0;

  let discount = rule.value;
  if (rule.type === "percent") {
    discount = Math.min(rule.maxDiscount, Math.round((subtotal * rule.value) / 100));
  }
  return Math.min(subtotal - 1, discount);
}

export default function CartPage({ cart, onChangeQty, onRemove, onClear, draftNote, setDraftNote, onToast }) {
  const [placing, setPlacing] = useState(false);
  const [pickupSlot, setPickupSlot] = useState(PICKUP_SLOTS[0]);
  const [coupons, setCoupons] = useState([]);
  const [couponInput, setCouponInput] = useState("");
  const [appliedCode, setAppliedCode] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    api.get("/orders/coupons").then((res) => setCoupons(res.data)).catch(() => {});
  }, []);

  let subtotal = 0;
  let estPrep = 0;
  for (const item of cart) {
    subtotal += item.price * item.quantity;
    if ((item.prepTime || 8) > estPrep) {
      estPrep = item.prepTime || 8;
    }
  }

  const discount = getDiscountPreview(coupons, appliedCode, subtotal);
  const finalTotal = Math.max(0, subtotal - discount);

  function applyCoupon(rawCode) {
    const code = String(rawCode || "").trim().toUpperCase();
    if (!code) return;

    const matched = coupons.find((c) => c.code === code);
    if (!matched) {
      onToast("Invalid coupon code");
      return;
    }
    if (subtotal < matched.minSubtotal) {
      onToast(`${matched.code} requires minimum order ${formatPrice(matched.minSubtotal)}`);
      return;
    }

    setAppliedCode(matched.code);
    setCouponInput(matched.code);
    onToast(`Coupon ${matched.code} applied!`);
  }

  async function placeOrder() {
    if (cart.length === 0) return;
    setPlacing(true);
    try {
      const response = await api.post("/orders", {
        items: cart.map((item) => ({ foodId: item._id, quantity: item.quantity })),
        note: draftNote,
        pickupSlot,
        couponCode: discount > 0 ? appliedCode : "",
      });
      onClear();
      onToast(`Order ${response.data.order.orderNumber} placed successfully`);
      navigate("/orders");
    } catch (err) {
      onToast(err.response?.data?.message || "Could not place order. Please try again.");
    } finally {
      setPlacing(false);
    }
  }

  return (
    <div className="page-wrap">
      <div className="page-title title-with-action">
        <div>
          <div className="eyebrow">ALMOST THERE</div>
          <h1>Your cart<span>.</span></h1>
          <p>Check your items, apply a campus promo code, and pick your break slot.</p>
        </div>
        {cart.length > 0 && (
          <button className="button button-light" onClick={onClear}>
            <Trash2 size={15} /> Clear cart
          </button>
        )}
      </div>

      {cart.length === 0 ? (
        <div className="empty-panel">
          <ShoppingBag size={38} />
          <h2>Your cart is taking a break</h2>
          <p>Add something delicious from the menu.</p>
          <Link to="/" className="button button-dark">Browse menu <ArrowRight size={16} /></Link>
        </div>
      ) : (
        <div className="cart-layout">
          <div className="cart-items">
            {cart.map((item) => (
              <div className="cart-item" key={item._id}>
                <img src={item.image || IMG_FALLBACK} onError={(e) => { e.currentTarget.src = IMG_FALLBACK; }} alt={item.name} />
                <div className="cart-item-info">
                  <b>{item.name}</b>
                  <span>{formatPrice(item.price)} each · ~{item.prepTime || 8} min prep</span>
                  <div className="qty-control">
                    <button onClick={() => onChangeQty(item._id, -1)} aria-label="Decrease quantity"><Minus size={14} /></button>
                    <b>{item.quantity}</b>
                    <button onClick={() => onChangeQty(item._id, 1)} aria-label="Increase quantity"><Plus size={14} /></button>
                  </div>
                </div>
                <div className="cart-item-end">
                  <strong>{formatPrice(item.price * item.quantity)}</strong>
                  <button className="icon-button danger" title="Remove item" onClick={() => onRemove(item._id)}>
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <aside className="summary-card">
            <h3>Order summary</h3>

            <div className="coupon-box">
              <span className="eyebrow">PROMO CODE</span>
              <div className="coupon-input-row">
                <input
                  placeholder="Enter code (e.g. CAMPUS10)"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                />
                {appliedCode ? (
                  <button type="button" className="mini-button red" onClick={() => { setAppliedCode(""); setCouponInput(""); }}>
                    Remove
                  </button>
                ) : (
                  <button type="button" className="mini-button dark" onClick={() => applyCoupon(couponInput)}>
                    Apply
                  </button>
                )}
              </div>
              <div className="coupon-chips">
                {coupons.map((c) => (
                  <button
                    key={c.code}
                    type="button"
                    className={`coupon-chip ${appliedCode === c.code ? "active" : ""}`}
                    onClick={() => applyCoupon(c.code)}
                    title={c.label}
                  >
                    <Tag size={11} /> {c.code}
                  </button>
                ))}
              </div>
            </div>

            <div className="summary-line"><span>Subtotal</span><b>{formatPrice(subtotal)}</b></div>
            {discount > 0 && (
              <div className="summary-line discount-line">
                <span>Discount ({appliedCode})</span>
                <b>-{formatPrice(discount)}</b>
              </div>
            )}
            <div className="summary-line"><span>Est. kitchen prep</span><b>~{estPrep} mins</b></div>
            <div className="summary-line"><span>Pickup fee</span><b>Free</b></div>
            <div className="summary-total"><span>Total</span><b>{formatPrice(finalTotal)}</b></div>

            <label className="note-label">
              Pickup time slot
              <select value={pickupSlot} onChange={(e) => setPickupSlot(e.target.value)}>
                {PICKUP_SLOTS.map((slot) => <option key={slot} value={slot}>{slot}</option>)}
              </select>
            </label>

            <label className="note-label">
              Note for the canteen
              <textarea
                value={draftNote}
                onChange={(e) => setDraftNote(e.target.value)}
                placeholder="Less spicy, extra chutney, no onions..."
                rows="3"
              />
            </label>

            <button className="button button-dark full-button" disabled={placing} onClick={placeOrder}>
              {placing ? "Placing order..." : `Place order · ${formatPrice(finalTotal)}`} <ArrowRight size={16} />
            </button>
            <small className="secure-note"><CheckCircle2 size={14} /> Pay at pickup · No online payment required</small>
          </aside>
        </div>
      )}
    </div>
  );
}
