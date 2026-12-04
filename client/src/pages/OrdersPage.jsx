import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { RefreshCw, BellRing, ClipboardList, Star, Receipt, RotateCcw, Printer, X } from "lucide-react";
import api from "../api";
import { BrandLogo } from "../components/Navbar";
import { formatPrice } from "../data/menuData";

const ACTIVE_STATUSES = ["PENDING", "ACCEPTED", "PREPARING", "READY"];
const PROGRESS_STEPS = ["PENDING", "ACCEPTED", "PREPARING", "READY", "COMPLETED"];

function getOrderStatusMessage(order) {
  if (order.status === "READY") return "Your food is ready. Please collect it at the counter.";
  if (order.status === "COMPLETED") return "Collected. Enjoy your meal!";
  if (order.status === "REJECTED") return "This order was rejected by the canteen.";
  if (order.status === "CANCELLED") return "This order was cancelled.";

  const ahead = order.queueAhead || 0;
  const waitMins = Math.max(3, ahead * 3 + 3);
  return `Estimated wait: ${waitMins} minutes · ${ahead} orders ahead`;
}

export default function OrdersPage({ onToast, onReorder }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("ALL");
  const [receiptOrder, setReceiptOrder] = useState(null);

  function loadOrders() {
    api
      .get("/orders/mine")
      .then((res) => setOrders(res.data))
      .catch(() => onToast("Unable to load orders"))
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    loadOrders();
    const timer = setInterval(loadOrders, 10000);
    return () => clearInterval(timer);
  }, []);

  async function cancelOrder(id) {
    try {
      await api.patch(`/orders/${id}/cancel`);
      onToast("Order cancelled");
      loadOrders();
    } catch (err) {
      onToast(err.response?.data?.message || "Unable to cancel order");
    }
  }

  async function rateOrder(id, rating, review) {
    try {
      await api.post(`/orders/${id}/rate`, { rating, review });
      onToast("Thanks for rating your meal!");
      loadOrders();
    } catch (err) {
      onToast(err.response?.data?.message || "Could not submit rating");
    }
  }

  const readyOrders = orders.filter((o) => o.status === "READY");
  const validOrders = orders.filter((o) => o.status !== "CANCELLED" && o.status !== "REJECTED");
  const totalSpent = validOrders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);
  const totalSaved = validOrders.reduce((sum, o) => sum + (o.discountAmount || 0), 0);
  const activeCount = orders.filter((o) => ACTIVE_STATUSES.includes(o.status)).length;

  const filteredOrders = orders.filter((o) => {
    if (filter === "ACTIVE") return ACTIVE_STATUSES.includes(o.status);
    if (filter === "COMPLETED") return o.status === "COMPLETED";
    if (filter === "CLOSED") return o.status === "CANCELLED" || o.status === "REJECTED";
    return true;
  });

  return (
    <div className="page-wrap">
      <div className="page-title title-with-action">
        <div>
          <div className="eyebrow">YOUR FOOD JOURNEY</div>
          <h1>My orders<span>.</span></h1>
          <p>Track kitchen progress live, view receipts, and rate completed meals.</p>
        </div>
        <button className="button button-light" onClick={loadOrders}>
          <RefreshCw size={16} /> Refresh
        </button>
      </div>

      {readyOrders.length > 0 && (
        <div className="ready-banner">
          <BellRing size={19} />
          <div>
            <b>Ready for counter pickup!</b>
            <span>Order {readyOrders.map((o) => o.orderNumber).join(", ")} is hot and waiting at the counter.</span>
          </div>
        </div>
      )}

      {orders.length > 0 && (
        <div className="student-stats-strip">
          <div><small>Orders placed</small><b>{orders.length}</b></div>
          <div><small>Active now</small><b>{activeCount}</b></div>
          <div><small>Total spent</small><b>{formatPrice(totalSpent)}</b></div>
          <div><small>Coupon savings</small><b>{formatPrice(totalSaved)}</b></div>
        </div>
      )}

      {orders.length > 0 && (
        <div className="category-row compact">
          {[
            ["ALL", "All orders"],
            ["ACTIVE", "Active"],
            ["COMPLETED", "Completed"],
            ["CLOSED", "Cancelled / Rejected"],
          ].map(([key, label]) => (
            <button key={key} onClick={() => setFilter(key)} className={`category-pill ${filter === key ? "selected" : ""}`}>
              {label}
            </button>
          ))}
        </div>
      )}

      {loading ? (
        <div className="empty-panel">Loading your orders...</div>
      ) : filteredOrders.length === 0 ? (
        <div className="empty-panel">
          <ClipboardList size={38} />
          <h2>{orders.length === 0 ? "No orders yet" : "No orders in this filter"}</h2>
          <p>{orders.length === 0 ? "Your next favourite meal is just a few clicks away." : "Try switching order filter above."}</p>
          <Link to="/" className="button button-dark">Explore menu</Link>
        </div>
      ) : (
        <div className="orders-list">
          {filteredOrders.map((order) => (
            <OrderCard
              key={order._id}
              order={order}
              onCancel={cancelOrder}
              onReorder={onReorder}
              onRate={rateOrder}
              onReceipt={() => setReceiptOrder(order)}
            />
          ))}
        </div>
      )}

      {receiptOrder && <ReceiptModal order={receiptOrder} onClose={() => setReceiptOrder(null)} />}
    </div>
  );
}

function OrderCard({ order, onCancel, onReorder, onRate, onReceipt }) {
  const [stars, setStars] = useState(5);
  const [review, setReview] = useState("");
  const [showRateBox, setShowRateBox] = useState(false);

  const stepIndex = PROGRESS_STEPS.indexOf(order.status);
  const showProgress = order.status !== "REJECTED" && order.status !== "CANCELLED";

  return (
    <article className="order-card">
      <div className="order-top">
        <div>
          <span className="eyebrow">ORDER NUMBER</span>
          <h3>{order.orderNumber}</h3>
          <small>
            {new Date(order.createdAt).toLocaleString()}
            {order.pickupSlot ? ` · Pickup: ${order.pickupSlot}` : ""}
          </small>
        </div>
        <div className="order-top-right">
          {order.couponCode && (
            <span className="coupon-used-badge">{order.couponCode} (-{formatPrice(order.discountAmount)})</span>
          )}
          <span className={`status status-${order.status.toLowerCase()}`}>{order.status}</span>
        </div>
      </div>

      <div className="order-products">
        {order.items.map((item, idx) => <span key={idx}>{item.name} × {item.quantity}</span>)}
      </div>

      {order.note && <div className="order-note-box">Note: “{order.note}”</div>}

      {showProgress && (
        <div className="progress-track">
          {PROGRESS_STEPS.map((step, i) => (
            <div key={step} className={`progress-step ${i <= stepIndex ? "done" : ""}`}>
              <span />
              <small>{step}</small>
            </div>
          ))}
        </div>
      )}

      {order.status === "COMPLETED" && (
        <div className="rating-section">
          {order.rating ? (
            <div className="rated-summary">
              <span className="stars-row">
                {[1, 2, 3, 4, 5].map((n) => (
                  <Star key={n} size={14} fill={n <= order.rating ? "#e6a700" : "none"} color={n <= order.rating ? "#e6a700" : "#c5c9be"} />
                ))}
              </span>
              <span>Rated {order.rating}/5{order.review ? ` · “${order.review}”` : ""}</span>
            </div>
          ) : !showRateBox ? (
            <button type="button" className="text-button" onClick={() => setShowRateBox(true)}>★ Rate this order</button>
          ) : (
            <div className="rate-form">
              <div className="stars-picker">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button key={n} type="button" onClick={() => setStars(n)} aria-label={`Rate ${n} stars`}>
                    <Star size={18} fill={n <= stars ? "#e6a700" : "none"} color={n <= stars ? "#e6a700" : "#a9afa2"} />
                  </button>
                ))}
              </div>
              <input placeholder="Optional short feedback..." value={review} onChange={(e) => setReview(e.target.value)} />
              <button type="button" className="mini-button dark" onClick={() => { onRate(order._id, stars, review); setShowRateBox(false); }}>
                Submit
              </button>
            </div>
          )}
        </div>
      )}

      <div className="order-bottom">
        <div>
          <b>{formatPrice(order.totalAmount)}</b>
          <small>{getOrderStatusMessage(order)}</small>
        </div>
        <div className="order-card-actions">
          <button className="mini-button light-btn" onClick={onReceipt}><Receipt size={12} /> Receipt</button>
          {order.status === "PENDING" && (
            <button className="text-button danger" onClick={() => onCancel(order._id)}>Cancel</button>
          )}
          <button className="mini-button green" onClick={() => onReorder(order)}>
            <RotateCcw size={12} /> Order again
          </button>
        </div>
      </div>
    </article>
  );
}

function ReceiptModal({ order, onClose }) {
  const subtotal = order.subtotalAmount || (order.totalAmount + (order.discountAmount || 0));

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="dish-modal receipt-modal" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" aria-label="Close receipt" onClick={onClose}><X size={18} /></button>
        <div className="modal-body">
          <div className="receipt-brand-head">
            <BrandLogo size={32} />
            <div>
              <div className="eyebrow">CAMPUSBITE TOKEN RECEIPT</div>
              <small>Campus Canteen Pre-Ordering</small>
            </div>
          </div>
          <div className="modal-title-row">
            <h2>Order {order.orderNumber}</h2>
            <span className={`status status-${order.status.toLowerCase()}`}>{order.status}</span>
          </div>
          <p className="receipt-meta">
            Placed: {new Date(order.createdAt).toLocaleString()}
            <br />
            Pickup Slot: {order.pickupSlot || "ASAP (10–15 mins)"}
          </p>
          <div className="receipt-lines">
            {order.items.map((item, idx) => (
              <div key={idx} className="receipt-line">
                <span>{item.name} × {item.quantity}</span>
                <b>{formatPrice(item.price * item.quantity)}</b>
              </div>
            ))}
          </div>
          <div className="summary-line"><span>Subtotal</span><b>{formatPrice(subtotal)}</b></div>
          {order.discountAmount > 0 && (
            <div className="summary-line discount-line">
              <span>Coupon ({order.couponCode})</span>
              <b>-{formatPrice(order.discountAmount)}</b>
            </div>
          )}
          <div className="summary-total"><span>Amount Payable at Counter</span><b>{formatPrice(order.totalAmount)}</b></div>
          <div className="modal-actions">
            <button type="button" className="button button-light modal-add-btn" onClick={() => window.print()}>
              <Printer size={15} /> Print receipt
            </button>
            <button type="button" className="button button-dark modal-add-btn" onClick={onClose}>Done</button>
          </div>
        </div>
      </div>
    </div>
  );
}
