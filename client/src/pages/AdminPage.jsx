import React, { useEffect, useState } from "react";
import {
  LayoutDashboard, Utensils, RefreshCw, ClipboardList, Clock3,
  ShoppingBag, Star, Search, X, Plus, Trash2
} from "lucide-react";
import api from "../api";
import { BrandLogo } from "../components/Navbar";
import { FOOD_CATEGORIES, IMG_FALLBACK, formatPrice } from "../data/menuData";

const INITIAL_FOOD_FORM = {
  name: "",
  category: "Snacks",
  price: "",
  prepTime: "8",
  spiceLevel: "Mild",
  calories: "250",
  tagsText: "",
  description: "",
  image: "",
  available: true,
};

export default function AdminPage({ onToast }) {
  const [tab, setTab] = useState("orders");
  const [orders, setOrders] = useState([]);
  const [foods, setFoods] = useState([]);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [orderFilter, setOrderFilter] = useState("ALL");
  const [orderSearch, setOrderSearch] = useState("");
  const [form, setForm] = useState(INITIAL_FOOD_FORM);

  async function loadDashboard() {
    try {
      const [ordersRes, foodsRes, statsRes] = await Promise.all([
        api.get("/orders"),
        api.get("/foods?all=true"),
        api.get("/orders/stats/summary"),
      ]);
      setOrders(ordersRes.data);
      setFoods(foodsRes.data);
      setStats(statsRes.data);
    } catch {
      onToast("Could not load admin data. Please sign in again if needed.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDashboard();
    const timer = setInterval(loadDashboard, 10000);
    return () => clearInterval(timer);
  }, []);

  async function updateOrderStatus(id, status) {
    try {
      await api.patch(`/orders/${id}/status`, { status });
      onToast(`Order updated to ${status}`);
      loadDashboard();
    } catch (err) {
      onToast(err.response?.data?.message || "Status update failed");
    }
  }

  function resetForm() {
    setEditingId(null);
    setForm(INITIAL_FOOD_FORM);
  }

  async function saveFood(event) {
    event.preventDefault();
    const payload = {
      name: form.name,
      category: form.category,
      price: Number(form.price),
      prepTime: Math.max(1, Number(form.prepTime) || 8),
      spiceLevel: form.spiceLevel || "Mild",
      calories: Math.max(0, Number(form.calories) || 0),
      tags: form.tagsText.split(",").map((s) => s.trim()).filter(Boolean),
      description: form.description,
      image: form.image,
      available: form.available,
    };

    try {
      if (editingId) {
        await api.put(`/foods/${editingId}`, payload);
        onToast("Food item updated");
      } else {
        await api.post("/foods", payload);
        onToast("Food item added");
      }
      resetForm();
      loadDashboard();
    } catch (err) {
      onToast(err.response?.data?.message || "Could not save food item");
    }
  }

  function startEditFood(food) {
    setEditingId(food._id);
    setForm({
      name: food.name,
      category: food.category,
      price: food.price,
      prepTime: String(food.prepTime || 8),
      spiceLevel: food.spiceLevel || "Mild",
      calories: String(food.calories || 250),
      tagsText: (food.tags || []).join(", "),
      description: food.description || "",
      image: food.image || "",
      available: food.available,
    });
    setTab("menu");
  }

  async function deleteFood(id) {
    if (!confirm("Delete this food item?")) return;
    try {
      await api.delete(`/foods/${id}`);
      onToast("Food item deleted");
      loadDashboard();
    } catch (err) {
      onToast(err.response?.data?.message || "Delete failed");
    }
  }

  async function toggleFoodAvailability(food) {
    try {
      await api.put(`/foods/${food._id}`, { ...food, available: !food.available });
      loadDashboard();
    } catch {
      onToast("Could not update availability");
    }
  }

  function renderOrderActions(order) {
    if (order.status === "PENDING") {
      return (
        <>
          <button className="mini-button green" onClick={() => updateOrderStatus(order._id, "ACCEPTED")}>Accept</button>
          <button className="mini-button red" onClick={() => updateOrderStatus(order._id, "REJECTED")}>Reject</button>
        </>
      );
    }
    if (order.status === "ACCEPTED") {
      return <button className="mini-button dark" onClick={() => updateOrderStatus(order._id, "PREPARING")}>Start preparing</button>;
    }
    if (order.status === "PREPARING") {
      return <button className="mini-button green" onClick={() => updateOrderStatus(order._id, "READY")}>Mark ready</button>;
    }
    if (order.status === "READY") {
      return <button className="mini-button dark" onClick={() => updateOrderStatus(order._id, "COMPLETED")}>Complete</button>;
    }
    return <span className="muted">—</span>;
  }

  const activeOrders = orders.filter((o) => ["PENDING", "ACCEPTED", "PREPARING", "READY"].includes(o.status));
  const filteredOrders = orders.filter((o) => {
    const matchesStatus =
      orderFilter === "ALL" ||
      (orderFilter === "ACTIVE" ? ["PENDING", "ACCEPTED", "PREPARING", "READY"].includes(o.status) : o.status === orderFilter);

    const query = orderSearch.trim().toLowerCase();
    const matchesSearch =
      !query ||
      o.orderNumber.toLowerCase().includes(query) ||
      (o.user?.name || "").toLowerCase().includes(query) ||
      (o.items || []).some((item) => item.name.toLowerCase().includes(query));

    return matchesStatus && matchesSearch;
  });

  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <div className="admin-brand">
          <BrandLogo size={34} />
          <div>
            <b>Campus<span className="brand-accent">Bite</span></b>
            <small className="admin-sub-brand">KitchenDesk</small>
          </div>
        </div>
        <span className="sidebar-label">WORKSPACE</span>
        <button className={tab === "orders" ? "side-link chosen" : "side-link"} onClick={() => setTab("orders")}>
          <LayoutDashboard size={17} /><span>Overview &amp; orders</span>
        </button>
        <button className={tab === "menu" ? "side-link chosen" : "side-link"} onClick={() => setTab("menu")}>
          <Utensils size={17} /><span>Food management</span>
        </button>
        <div className="sidebar-bottom">
          <span className="admin-avatar">A</span>
          <span><b>Canteen Admin</b><small>Administrator</small></span>
        </div>
      </aside>

      <section className="admin-main">
        <div className="admin-header">
          <div>
            <div className="eyebrow">CANTEEN CONTROL CENTRE</div>
            <h1>{tab === "orders" ? "Good day, Admin." : "Food management."}</h1>
            <p>{tab === "orders" ? "Review incoming orders and keep the campus queue moving." : "Keep your menu fresh and up to date."}</p>
          </div>
          <button className="button button-light" onClick={loadDashboard}><RefreshCw size={16} /> Refresh</button>
        </div>

        {loading ? (
          <div className="empty-panel">Loading dashboard...</div>
        ) : tab === "orders" ? (
          <>
            <div className="stats-grid">
              <StatCard label="Today's orders" value={stats.todayOrders || 0} icon={<ClipboardList />} />
              <StatCard label="Active orders" value={activeOrders.length} icon={<Clock3 />} />
              <StatCard label="Today's sales" value={formatPrice(stats.todaySales)} icon={<ShoppingBag />} />
              <StatCard
                label={stats.ratingCount ? `Rating (${stats.ratingCount})` : "Completed"}
                value={stats.avgRating ? `${stats.avgRating} ★` : (stats.completed || 0)}
                icon={<Star />}
              />
            </div>

            {Array.isArray(stats.topItems) && stats.topItems.length > 0 && (
              <div className="top-items-strip">
                <span className="eyebrow">TOP ORDERED TODAY:</span>
                {stats.topItems.map((it) => (
                  <span key={it.name} className="top-item-pill">{it.name} × {it.quantity}</span>
                ))}
              </div>
            )}

            <div className="admin-section-head">
              <div>
                <h2>Live orders ({filteredOrders.length})</h2>
                <p>Filter by status or search by order number, student, or dish.</p>
              </div>
              <span className="live-indicator">● LIVE UPDATES</span>
            </div>

            <div className="admin-order-toolbar">
              <div className="category-row compact">
                {["ALL", "PENDING", "ACTIVE", "READY", "COMPLETED"].map((status) => (
                  <button
                    key={status}
                    onClick={() => setOrderFilter(status)}
                    className={`category-pill ${orderFilter === status ? "selected" : ""}`}
                  >
                    {status}
                  </button>
                ))}
              </div>
              <div className="search-box">
                <Search size={16} />
                <input placeholder="Search order / student..." value={orderSearch} onChange={(e) => setOrderSearch(e.target.value)} />
                {orderSearch && <button onClick={() => setOrderSearch("")}><X size={14} /></button>}
              </div>
            </div>

            <div className="admin-orders">
              {filteredOrders.map((order) => (
                <div className="admin-order" key={order._id}>
                  <div className="admin-order-id">
                    <b>{order.orderNumber}</b>
                    <small>
                      {order.user?.name || "Student"} · {new Date(order.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                    </small>
                    {order.pickupSlot && <small className="slot-tag">Slot: {order.pickupSlot}</small>}
                  </div>
                  <div className="admin-order-items">
                    {order.items.map((item, idx) => <span key={idx}>{item.name} × {item.quantity}</span>)}
                    {order.note && <em className="admin-order-note">Note: {order.note}</em>}
                    {order.couponCode && (
                      <small className="slot-tag">Coupon: {order.couponCode} (-{formatPrice(order.discountAmount)})</small>
                    )}
                    {order.rating && (
                      <small className="slot-tag">Rated {order.rating}★{order.review ? ` — "${order.review}"` : ""}</small>
                    )}
                  </div>
                  <b className="admin-order-total">{formatPrice(order.totalAmount)}</b>
                  <span className={`status status-${order.status.toLowerCase()}`}>{order.status}</span>
                  <div className="order-actions">{renderOrderActions(order)}</div>
                </div>
              ))}
              {filteredOrders.length === 0 && <div className="empty-state">No matching orders found.</div>}
            </div>
          </>
        ) : (
          <div className="menu-admin-layout">
            <form className="food-form" onSubmit={saveFood}>
              <h2>{editingId ? "Edit food item" : "Add a food item"}</h2>
              <label>
                Food name
                <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Paneer Roll" />
              </label>
              <div className="form-two">
                <label>
                  Category
                  <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                    {FOOD_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                  </select>
                </label>
                <label>
                  Price (₹)
                  <input type="number" min="1" required value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
                </label>
              </div>
              <div className="form-two">
                <label>
                  Prep time (mins)
                  <input type="number" min="1" value={form.prepTime} onChange={(e) => setForm({ ...form, prepTime: e.target.value })} />
                </label>
                <label>
                  Calories (kcal)
                  <input type="number" min="0" value={form.calories} onChange={(e) => setForm({ ...form, calories: e.target.value })} />
                </label>
              </div>
              <div className="form-two">
                <label>
                  Style / Spice
                  <select value={form.spiceLevel} onChange={(e) => setForm({ ...form, spiceLevel: e.target.value })}>
                    {["Mild", "Medium", "Spicy", "Sweet", "Hot", "Chilled"].map((s) => <option key={s}>{s}</option>)}
                  </select>
                </label>
                <label>
                  Tags (comma sep.)
                  <input value={form.tagsText} onChange={(e) => setForm({ ...form, tagsText: e.target.value })} placeholder="Popular, Spicy" />
                </label>
              </div>
              <label>
                Description
                <textarea rows="3" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
              </label>
              <label>
                Image URL
                <input value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} placeholder="https://... or /images/..." />
              </label>
              <label className="check-label">
                <input type="checkbox" checked={form.available} onChange={(e) => setForm({ ...form, available: e.target.checked })} />
                Available for ordering
              </label>
              <button className="button button-dark full-button">
                {editingId ? "Save changes" : "Add to menu"} <Plus size={16} />
              </button>
              {editingId && (
                <button type="button" className="button button-light full-button" onClick={resetForm}>Cancel edit</button>
              )}
            </form>

            <div className="food-admin-list">
              <div className="admin-section-head">
                <div><h2>Menu items</h2><p>{foods.length} items in your canteen menu</p></div>
              </div>
              {foods.map((food) => (
                <div className="food-admin-row" key={food._id}>
                  <img src={food.image || IMG_FALLBACK} onError={(e) => { e.currentTarget.src = IMG_FALLBACK; }} alt={food.name} />
                  <div>
                    <b>{food.name}</b>
                    <small>{food.category} · {formatPrice(food.price)} · ~{food.prepTime || 8} min · {food.spiceLevel || "Mild"}</small>
                    <span className={food.available ? "available-text" : "unavailable-text"}>
                      {food.available ? "Available" : "Unavailable"}
                    </span>
                  </div>
                  <div className="food-admin-actions">
                    <button className="icon-button" title="Edit" onClick={() => startEditFood(food)}>✎</button>
                    <button className="icon-button" title="Toggle availability" onClick={() => toggleFoodAvailability(food)}>
                      <RefreshCw size={15} />
                    </button>
                    <button className="icon-button danger" title="Delete" onClick={() => deleteFood(food._id)}>
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

function StatCard({ label, value, icon }) {
  return (
    <div className="stat-card">
      <span className="stat-icon">{icon}</span>
      <span>{label}</span>
      <b>{value}</b>
    </div>
  );
}
