import React, { useEffect, useState } from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter, Routes, Route, Navigate, Link, useNavigate, useLocation } from "react-router-dom";
import axios from "axios";
import {
  ShoppingBag, Search, Clock3, CheckCircle2, LayoutDashboard, Utensils,
  ClipboardList, LogOut, Plus, Minus, Trash2, X, ArrowRight, RefreshCw,
  Heart, Flame, Sparkles, RotateCcw, Menu, User, SlidersHorizontal,
  Tag, Star, Receipt, Printer, BellRing, ShieldCheck
} from "lucide-react";
import "./style.css";

// ============================================================================
// 1. API CLIENT & CONSTANTS
// ============================================================================
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("canteen_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

const formatPrice = (amount) => `₹${Number(amount || 0).toFixed(0)}`;
const IMG_FALLBACK = "/images/food-fallback.svg";
const CATEGORIES = ["All", "Favorites", "Snacks", "Meals", "Drinks", "Desserts", "Combos"];
const FOOD_CATEGORIES = ["Snacks", "Meals", "Drinks", "Desserts", "Combos"];
const PICKUP_SLOTS = ["ASAP (10–15 mins)", "Morning Break (10:45 AM)", "Lunch Break (12:45 PM)", "Afternoon Break (3:15 PM)", "Evening (4:45 PM)"];
const CUSTOM_ADDONS = ["Extra green chutney", "Less spicy", "No onions", "Extra butter/cheese", "Pack takeaway"];
const ACTIVE_STATUSES = ["PENDING", "ACCEPTED", "PREPARING", "READY"];
const PROGRESS_STEPS = ["PENDING", "ACCEPTED", "PREPARING", "READY", "COMPLETED"];

const HERO_TILES = [
  { name: "Vada Pav & Chai Combo", label: "Vada Pav & Chai", price: "₹28", img: "/images/vada-pav-chai-combo.jpg" },
  { name: "Veg Biryani with Raita", label: "Veg Biryani", price: "₹110", img: "/images/veg-biryani.jpg" },
  { name: "Cheese Garlic Toast", label: "Garlic Toast", price: "₹60", img: "/images/cheese-garlic-toast.jpg" },
  { name: "Oreo Thick Shake", label: "Oreo Shake", price: "₹70", img: "/images/oreo-shake.jpg" },
];

// ============================================================================
// 2. NAVIGATION COMPONENTS
// ============================================================================
function BrandLogo({ size = 40 }) {
  return <img src="/favicon.svg" alt="CampusBite logo" width={size} height={size} className="brand-svg" />;
}

function Navbar({ user, cartCount, onLogout }) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const location = useLocation();
  const isAdmin = user && user.role === "ADMIN";

  useEffect(() => setDrawerOpen(false), [location.pathname]);

  return (
    <>
      <header className="topbar">
        <Link to="/" className="brand">
          <BrandLogo size={40} />
          <span className="brand-wordmark">
            <span className="brand-name">Campus<span className="brand-accent">Bite</span></span>
            <small>CAMPUS CANTEEN · PRE-ORDER</small>
          </span>
        </Link>

        <nav className="main-nav">
          {!isAdmin && (
            <>
              <Link className={location.pathname === "/" ? "active" : ""} to="/">Menu</Link>
              {user && <Link className={location.pathname === "/orders" ? "active" : ""} to="/orders">My orders</Link>}
            </>
          )}
          {isAdmin && <Link className="active" to="/admin">Admin dashboard</Link>}
        </nav>

        <div className="top-actions">
          {!isAdmin && (
            <Link to="/cart" className="cart-button">
              <ShoppingBag size={18} /><span>Cart</span>{cartCount > 0 && <b>{cartCount}</b>}
            </Link>
          )}
          {user ? (
            <div className="user-chip">
              <span className="avatar">{user.name ? user.name[0].toUpperCase() : "U"}</span>
              <span className="user-name">{user.name ? user.name.split(" ")[0] : "User"}</span>
              <button className="icon-button" title="Log out" onClick={onLogout}><LogOut size={17} /></button>
            </div>
          ) : (
            <Link className="button button-dark button-small desktop-login" to="/login">Log in <ArrowRight size={15} /></Link>
          )}
          <button className="icon-button mobile-menu-toggle" aria-label="Toggle navigation menu" onClick={() => setDrawerOpen(!drawerOpen)}>
            {drawerOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </header>

      {drawerOpen && (
        <div className="mobile-drawer">
          {!isAdmin && (
            <>
              <Link className={location.pathname === "/" ? "active" : ""} to="/">Explore Menu</Link>
              <Link className={location.pathname === "/cart" ? "active" : ""} to="/cart">Cart ({cartCount})</Link>
              {user && <Link className={location.pathname === "/orders" ? "active" : ""} to="/orders">My Orders</Link>}
            </>
          )}
          {isAdmin && <Link className="active" to="/admin">Admin Dashboard</Link>}
          {!user ? (
            <div className="mobile-drawer-auth">
              <Link className="button button-dark full-button" to="/login">Log in</Link>
              <Link className="button button-light full-button" to="/register">Create account</Link>
            </div>
          ) : (
            <button className="button button-light full-button" onClick={onLogout}><LogOut size={15} /> Log out ({user.name})</button>
          )}
        </div>
      )}
    </>
  );
}

function MobileBottomNav({ user, cartCount }) {
  const location = useLocation();
  if (user && user.role === "ADMIN") return null;
  const accountTarget = user ? "/orders" : "/login";
  const accountLabel = user && user.name ? user.name.split(" ")[0] : "Log in";
  const isAuthPage = location.pathname === "/login" || location.pathname === "/register";

  return (
    <nav className="mobile-bottom-nav" aria-label="Mobile navigation">
      <Link to="/" className={location.pathname === "/" ? "active" : ""}><Utensils size={18} /><span>Menu</span></Link>
      <Link to="/cart" className={location.pathname === "/cart" ? "active" : ""}>
        <span className="bottom-nav-icon"><ShoppingBag size={18} />{cartCount > 0 && <b>{cartCount}</b>}</span>
        <span>Cart</span>
      </Link>
      <Link to={accountTarget} className={location.pathname === "/orders" ? "active" : ""}><ClipboardList size={18} /><span>Orders</span></Link>
      <Link to={accountTarget} className={isAuthPage ? "active" : ""}><User size={18} /><span>{accountLabel}</span></Link>
    </nav>
  );
}

// ============================================================================
// 3. MENU PAGE, FOOD CARD & DISH QUICK-VIEW MODAL
// ============================================================================
function filterAndSortFoods(foods, { category, favorites, search, tagFilter, sortBy }) {
  const query = search.trim().toLowerCase();
  const filtered = foods.filter((food) => {
    const matchesCategory = category === "All" ? true : category === "Favorites" ? favorites.includes(food._id) : food.category === category;
    const searchText = `${food.name} ${food.description} ${(food.tags || []).join(" ")} ${food.spiceLevel || ""}`.toLowerCase();
    const matchesTag = tagFilter === "All" ? true : tagFilter === "Quick" ? (food.prepTime || 8) <= 5 : (food.tags || []).includes(tagFilter);
    return matchesCategory && searchText.includes(query) && matchesTag;
  });

  const sorted = [...filtered];
  if (sortBy === "price-asc") sorted.sort((a, b) => a.price - b.price);
  if (sortBy === "price-desc") sorted.sort((a, b) => b.price - a.price);
  if (sortBy === "prep-asc") sorted.sort((a, b) => (a.prepTime || 8) - (b.prepTime || 8));
  return sorted;
}

function MenuPage({ cart, cartCount, cartTotal, favorites, onToggleFavorite, onAdd, onChangeQty }) {
  const [foods, setFoods] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [tagFilter, setTagFilter] = useState("All");
  const [sortBy, setSortBy] = useState("featured");
  const [queueInfo, setQueueInfo] = useState({ activeOrders: 0, estimatedWaitMinutes: 5 });
  const [selectedFood, setSelectedFood] = useState(null);

  useEffect(() => {
    api.get("/foods").then((res) => setFoods(res.data)).catch(() => {}).finally(() => setLoading(false));
    api.get("/orders/queue-info").then((res) => setQueueInfo(res.data)).catch(() => {});
  }, []);

  const counts = { All: foods.length, Favorites: foods.filter((f) => favorites.includes(f._id)).length };
  for (const cat of FOOD_CATEGORIES) counts[cat] = foods.filter((f) => f.category === cat).length;
  const visibleFoods = filterAndSortFoods(foods, { category, favorites, search, tagFilter, sortBy });

  return (
    <div>
      <section className="hero">
        <div className="hero-copy">
          <div className="eyebrow"><span className="eyebrow-dot" /> THE CAMPUS FOOD EXPERIENCE</div>
          <h1>Your break.<br /><em>Your favourite bite.</em></h1>
          <p>Skip the queue, not the good food. Pre-order hot snacks, North &amp; South Indian meals, combos, and chilled shakes straight from your campus canteen.</p>
          <div className="hero-cta-row">
            <a href="#menu" className="button button-dark">Explore {foods.length || 26} dishes <ArrowRight size={17} /></a>
            <div className="live-queue-pill">
              <span className="live-dot" /><span><b>{queueInfo.activeOrders}</b> active in kitchen · ~{queueInfo.estimatedWaitMinutes} min wait</span>
            </div>
          </div>
          <div className="hero-meta">
            <span><Clock3 size={15} /> Break-slot pickup</span>
            <span><Tag size={15} /> Code CAMPUS10 (10% off)</span>
            <span><Sparkles size={15} /> {foods.length || 26} fresh dishes</span>
          </div>
        </div>

        <div className="hero-showcase">
          <div className="hero-showcase-head">
            <span className="eyebrow"><span className="eyebrow-dot" /> TODAY&apos;S CANTEEN PICKS</span>
            <span className="hero-badge-pill">HOT &amp; FRESH · CANTEEN BITES</span>
          </div>
          <div className="hero-bento">
            {HERO_TILES.map((tile) => (
              <a key={tile.name} href="#menu" className="hero-bento-tile" onClick={(e) => {
                const found = foods.find((f) => f.name === tile.name);
                if (found) { e.preventDefault(); setSelectedFood(found); }
              }}>
                <img src={tile.img} onError={(e) => { e.currentTarget.src = IMG_FALLBACK; }} alt={tile.label} />
                <div className="hero-bento-caption"><span>{tile.label}</span><b>{tile.price}</b></div>
              </a>
            ))}
          </div>
          <div className="hero-showcase-foot">
            <span className="note-icon"><Clock3 size={18} /></span>
            <div className="hero-foot-copy"><b>More break time, less waiting</b><small>Pre-order before the bell rings &amp; pick up fresh</small></div>
            <a href="#menu" className="mini-button green">Browse menu</a>
          </div>
        </div>
      </section>

      <section className="menu-section" id="menu">
        <div className="section-heading">
          <div>
            <div className="eyebrow">MADE FRESH FOR YOU</div>
            <h2>What are you craving?</h2>
            <p>Browse {foods.length} dishes across snacks, full meals, drinks, desserts &amp; value combos.</p>
          </div>
          <div className="menu-controls">
            <div className="search-box">
              <Search size={18} />
              <input placeholder="Search dishes, tags..." value={search} onChange={(e) => setSearch(e.target.value)} />
              {search && <button aria-label="Clear search" onClick={() => setSearch("")}><X size={15} /></button>}
            </div>
            <label className="sort-box" aria-label="Sort menu">
              <SlidersHorizontal size={15} />
              <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                <option value="featured">Featured</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="prep-asc">Fastest Prep</option>
              </select>
            </label>
          </div>
        </div>

        <div className="category-row">
          {CATEGORIES.map((cat) => (
            <button key={cat} onClick={() => setCategory(cat)} className={`category-pill ${category === cat ? "selected" : ""}`}>
              {cat === "Favorites" ? "♥ Favorites" : cat}<span className="pill-count">{counts[cat] ?? 0}</span>
            </button>
          ))}
        </div>

        <div className="tag-filter-row">
          {["All", "Popular", "Quick", "Spicy", "Chef Special", "Value Deal"].map((tag) => (
            <button key={tag} onClick={() => setTagFilter(tag)} className={`tag-chip ${tagFilter === tag ? "active" : ""}`}>
              {tag === "Spicy" && <Flame size={12} />}
              {tag === "Quick" && <Clock3 size={12} />}
              {(tag === "Popular" || tag === "Chef Special") && <Sparkles size={12} />}
              <span>{tag === "All" ? "All styles" : tag === "Quick" ? "Under 5 min" : tag}</span>
            </button>
          ))}
        </div>

        <div className="food-grid">
          {loading ? <div className="empty-state">Loading menu...</div> : visibleFoods.map((food) => {
            const cartItem = cart.find((item) => item._id === food._id);
            const qtyInCart = cartItem ? cartItem.quantity : 0;
            const isFav = favorites.includes(food._id);
            return (
              <article key={food._id} className={`food-card ${!food.available ? "unavailable" : ""}`}>
                <div className="food-image" onClick={() => setSelectedFood(food)} role="button" tabIndex={0} onKeyDown={(e) => e.key === "Enter" && setSelectedFood(food)}>
                  <img src={food.image || IMG_FALLBACK} onError={(e) => { e.currentTarget.src = IMG_FALLBACK; }} alt={food.name} loading="lazy" />
                  <span className="food-category">{food.category}</span>
                  <button type="button" className={`fav-button ${isFav ? "liked" : ""}`} aria-label="Save to favorites" onClick={(e) => { e.stopPropagation(); onToggleFavorite(food); }}>
                    <Heart size={14} fill={isFav ? "currentColor" : "none"} />
                  </button>
                  <span className="prep-badge"><Clock3 size={11} /> ~{food.prepTime || 8}m</span>
                  {food.spiceLevel && <span className={`spice-badge spice-${food.spiceLevel.toLowerCase()}`}>{food.spiceLevel}</span>}
                  {!food.available && <span className="sold-out">Unavailable</span>}
                </div>
                <div className="food-info">
                  <div className="food-title-row">
                    <h3 onClick={() => setSelectedFood(food)}><span className="veg-mark" title="Vegetarian"><span /></span>{food.name}</h3>
                    <b>{formatPrice(food.price)}</b>
                  </div>
                  <p>{food.description}</p>
                  <div className="food-tags">
                    {Array.isArray(food.tags) && food.tags.slice(0, 2).map((tag) => <span key={tag}>{tag}</span>)}
                    {food.calories ? <span className="cal-chip">{food.calories} kcal</span> : null}
                  </div>
                  {qtyInCart > 0 ? (
                    <div className="card-stepper">
                      <button type="button" onClick={() => onChangeQty(food._id, -1)}><Minus size={14} /></button>
                      <span>{qtyInCart} in cart</span>
                      <button type="button" onClick={() => onChangeQty(food._id, 1)}><Plus size={14} /></button>
                    </div>
                  ) : (
                    <button className="add-button" disabled={!food.available} onClick={() => onAdd(food)}><Plus size={16} /> Add to cart</button>
                  )}
                </div>
              </article>
            );
          })}
          {!loading && visibleFoods.length === 0 && (
            <div className="empty-state">
              No dishes match your current filters.{" "}
              <button className="text-button" onClick={() => { setCategory("All"); setTagFilter("All"); setSearch(""); }}>Reset filters</button>
            </div>
          )}
        </div>
      </section>

      <section className="promo-strip">
        <div className="promo-icon"><Tag size={22} /></div>
        <div><b>Campus Promo Codes: CAMPUS10 · BREAK20 · COMBO15</b><span>Apply a code in your cart for instant student discounts on break pre-orders.</span></div>
        <span className="promo-tag">CAMPUS MADE EASY</span>
      </section>

      {cartCount > 0 && (
        <div className="floating-cart-bar">
          <div><b>{cartCount} {cartCount === 1 ? "item" : "items"} in cart</b><span>Subtotal {formatPrice(cartTotal)}</span></div>
          <Link to="/cart" className="button button-dark button-small">Checkout <ArrowRight size={15} /></Link>
        </div>
      )}

      {selectedFood && (
        <DishModal
          food={selectedFood}
          isFav={favorites.includes(selectedFood._id)}
          onToggleFav={() => onToggleFavorite(selectedFood)}
          onClose={() => setSelectedFood(null)}
          onAdd={(qty, customNote) => { onAdd(selectedFood, qty, customNote); setSelectedFood(null); }}
        />
      )}
    </div>
  );
}

function DishModal({ food, isFav, onToggleFav, onClose, onAdd }) {
  const [qty, setQty] = useState(1);
  const [addons, setAddons] = useState([]);
  const toggleAddon = (label) => setAddons(addons.includes(label) ? addons.filter((x) => x !== label) : [...addons, label]);

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="dish-modal" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" aria-label="Close details" onClick={onClose}><X size={18} /></button>
        <img className="modal-image" src={food.image || IMG_FALLBACK} onError={(e) => { e.currentTarget.src = IMG_FALLBACK; }} alt={food.name} />
        <div className="modal-body">
          <div className="modal-meta-row">
            <span className="food-category inline">{food.category}</span>
            <span className="prep-inline"><Clock3 size={13} /> ~{food.prepTime || 8} mins</span>
            {food.calories ? <span className="prep-inline">· {food.calories} kcal</span> : null}
            <button type="button" className={`fav-pill ${isFav ? "liked" : ""}`} onClick={onToggleFav}>
              <Heart size={13} fill={isFav ? "currentColor" : "none"} /> {isFav ? "Saved" : "Save"}
            </button>
          </div>
          <div className="modal-title-row"><h2>{food.name}</h2><b>{formatPrice(food.price)}</b></div>
          <p>{food.description}</p>
          {Array.isArray(food.tags) && food.tags.length > 0 && <div className="food-tags">{food.tags.map((t) => <span key={t}>{t}</span>)}</div>}
          <div className="addon-section">
            <span className="eyebrow">CUSTOMIZE YOUR ORDER (OPTIONAL)</span>
            <div className="addon-chips">
              {CUSTOM_ADDONS.map((opt) => (
                <button key={opt} type="button" className={`tag-chip ${addons.includes(opt) ? "active" : ""}`} onClick={() => toggleAddon(opt)}>{opt}</button>
              ))}
            </div>
          </div>
          <div className="modal-actions">
            <div className="qty-control modal-qty">
              <button type="button" onClick={() => setQty(Math.max(1, qty - 1))}><Minus size={14} /></button>
              <b>{qty}</b>
              <button type="button" onClick={() => setQty(Math.min(20, qty + 1))}><Plus size={14} /></button>
            </div>
            <button className="button button-dark modal-add-btn" disabled={!food.available} onClick={() => onAdd(qty, addons.join(", "))}>
              {food.available ? `Add ${qty} · ${formatPrice(food.price * qty)}` : "Currently unavailable"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 4. STUDENT / ADMIN LOGIN & REGISTRATION PAGE
// ============================================================================
function AuthPage({ onLogin, register = false }) {
  const [loginRole, setLoginRole] = useState("STUDENT");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const res = await api.post(register ? "/auth/register" : "/auth/login", register ? { name, email, password } : { email, password, role: loginRole });
      onLogin(res.data);
    } catch (err) {
      setError(err.response?.data?.message || "Cannot connect to server. Check that the backend is running.");
    } finally {
      setBusy(false);
    }
  }

  let eyebrow = "STUDENT ACCESS";
  let title = "Student Login";
  let subtitle = "Log in to order your campus favourites.";
  if (register) { eyebrow = "CREATE YOUR ACCOUNT"; title = "Join CampusBite"; subtitle = "Create a student account to start ordering."; }
  else if (loginRole === "ADMIN") { eyebrow = "CANTEEN STAFF ACCESS"; title = "Admin Login"; subtitle = "Sign in to manage incoming orders and the canteen menu."; }

  return (
    <div className="auth-layout">
      <div className="auth-art">
        <div className="eyebrow">WELCOME TO CAMPUSBITE</div>
        <h2>Good food<br /><em>on your time.</em></h2>
        <p>Your campus canteen, made simpler. Order ahead for your break or manage kitchen orders from one portal.</p>
        <img src="/images/vada-pav-chai-combo.jpg" onError={(e) => { e.currentTarget.src = IMG_FALLBACK; }} alt="CampusBite snacks" />
      </div>

      <form className="auth-card" onSubmit={handleSubmit}>
        {!register && (
          <div className="role-switch" role="tablist" aria-label="Choose login type">
            <button type="button" className={loginRole === "STUDENT" ? "role-tab active" : "role-tab"} onClick={() => { setLoginRole("STUDENT"); setError(""); }}>
              <User size={15} /> Student Login
            </button>
            <button type="button" className={loginRole === "ADMIN" ? "role-tab active" : "role-tab"} onClick={() => { setLoginRole("ADMIN"); setError(""); }}>
              <ShieldCheck size={15} /> Admin Login
            </button>
          </div>
        )}
        <div className="eyebrow">{eyebrow}</div>
        <h2>{title}</h2>
        <p>{subtitle}</p>
        {register && <label>Full name<input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" /></label>}
        <label>Email address<input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder={loginRole === "ADMIN" && !register ? "admin@example.com" : "student@example.com"} /></label>
        <label>Password<input type="password" minLength="6" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 6 characters" /></label>
        {error && <div className="form-error">{error}</div>}
        <button className="button button-dark full-button" disabled={busy}>
          {busy ? "Please wait..." : register ? "Create account" : `Log in as ${loginRole === "ADMIN" ? "Admin" : "Student"}`} <ArrowRight size={16} />
        </button>
        {(register || loginRole === "STUDENT") && (
          <div className="auth-switch">
            {register ? "Already have an account?" : "New to CampusBite?"}{" "}
            <Link to={register ? "/login" : "/register"}>{register ? "Log in" : "Create an account"}</Link>
          </div>
        )}
      </form>
    </div>
  );
}

// ============================================================================
// 5. CART & PROMO COUPON CHECKOUT PAGE
// ============================================================================
function getDiscountPreview(coupons, code, subtotal) {
  const rule = coupons.find((c) => c.code === code);
  if (!rule || subtotal <= 0 || subtotal < rule.minSubtotal) return 0;
  const discount = rule.type === "percent" ? Math.min(rule.maxDiscount, Math.round((subtotal * rule.value) / 100)) : rule.value;
  return Math.min(subtotal - 1, discount);
}

function CartPage({ cart, onChangeQty, onRemove, onClear, draftNote, setDraftNote, onToast }) {
  const [placing, setPlacing] = useState(false);
  const [pickupSlot, setPickupSlot] = useState(PICKUP_SLOTS[0]);
  const [coupons, setCoupons] = useState([]);
  const [couponInput, setCouponInput] = useState("");
  const [appliedCode, setAppliedCode] = useState("");
  const navigate = useNavigate();

  useEffect(() => { api.get("/orders/coupons").then((res) => setCoupons(res.data)).catch(() => {}); }, []);

  let subtotal = 0;
  let estPrep = 0;
  for (const item of cart) {
    subtotal += item.price * item.quantity;
    if ((item.prepTime || 8) > estPrep) estPrep = item.prepTime || 8;
  }

  const discount = getDiscountPreview(coupons, appliedCode, subtotal);
  const finalTotal = Math.max(0, subtotal - discount);

  function applyCoupon(rawCode) {
    const code = String(rawCode || "").trim().toUpperCase();
    if (!code) return;
    const matched = coupons.find((c) => c.code === code);
    if (!matched) return onToast("Invalid coupon code");
    if (subtotal < matched.minSubtotal) return onToast(`${matched.code} requires minimum order ${formatPrice(matched.minSubtotal)}`);
    setAppliedCode(matched.code);
    setCouponInput(matched.code);
    onToast(`Coupon ${matched.code} applied!`);
  }

  async function placeOrder() {
    if (!cart.length) return;
    setPlacing(true);
    try {
      const res = await api.post("/orders", { items: cart.map((x) => ({ foodId: x._id, quantity: x.quantity })), note: draftNote, pickupSlot, couponCode: discount > 0 ? appliedCode : "" });
      onClear();
      onToast(`Order ${res.data.order.orderNumber} placed successfully`);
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
        <div><div className="eyebrow">ALMOST THERE</div><h1>Your cart<span>.</span></h1><p>Check your items, apply a campus promo code, and pick your break slot.</p></div>
        {cart.length > 0 && <button className="button button-light" onClick={onClear}><Trash2 size={15} /> Clear cart</button>}
      </div>
      {cart.length === 0 ? (
        <div className="empty-panel"><ShoppingBag size={38} /><h2>Your cart is taking a break</h2><p>Add something delicious from the menu.</p><Link to="/" className="button button-dark">Browse menu <ArrowRight size={16} /></Link></div>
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
                    <button onClick={() => onChangeQty(item._id, -1)}><Minus size={14} /></button><b>{item.quantity}</b><button onClick={() => onChangeQty(item._id, 1)}><Plus size={14} /></button>
                  </div>
                </div>
                <div className="cart-item-end">
                  <strong>{formatPrice(item.price * item.quantity)}</strong>
                  <button className="icon-button danger" title="Remove item" onClick={() => onRemove(item._id)}><Trash2 size={15} /></button>
                </div>
              </div>
            ))}
          </div>
          <aside className="summary-card">
            <h3>Order summary</h3>
            <div className="coupon-box">
              <span className="eyebrow">PROMO CODE</span>
              <div className="coupon-input-row">
                <input placeholder="Enter code (e.g. CAMPUS10)" value={couponInput} onChange={(e) => setCouponInput(e.target.value.toUpperCase())} />
                {appliedCode ? <button type="button" className="mini-button red" onClick={() => { setAppliedCode(""); setCouponInput(""); }}>Remove</button> : <button type="button" className="mini-button dark" onClick={() => applyCoupon(couponInput)}>Apply</button>}
              </div>
              <div className="coupon-chips">
                {coupons.map((c) => <button key={c.code} type="button" className={`coupon-chip ${appliedCode === c.code ? "active" : ""}`} onClick={() => applyCoupon(c.code)} title={c.label}><Tag size={11} /> {c.code}</button>)}
              </div>
            </div>
            <div className="summary-line"><span>Subtotal</span><b>{formatPrice(subtotal)}</b></div>
            {discount > 0 && <div className="summary-line discount-line"><span>Discount ({appliedCode})</span><b>-{formatPrice(discount)}</b></div>}
            <div className="summary-line"><span>Est. kitchen prep</span><b>~{estPrep} mins</b></div>
            <div className="summary-line"><span>Pickup fee</span><b>Free</b></div>
            <div className="summary-total"><span>Total</span><b>{formatPrice(finalTotal)}</b></div>
            <label className="note-label">Pickup time slot<select value={pickupSlot} onChange={(e) => setPickupSlot(e.target.value)}>{PICKUP_SLOTS.map((s) => <option key={s} value={s}>{s}</option>)}</select></label>
            <label className="note-label">Note for the canteen<textarea value={draftNote} onChange={(e) => setDraftNote(e.target.value)} placeholder="Less spicy, extra chutney, no onions..." rows="3" /></label>
            <button className="button button-dark full-button" disabled={placing} onClick={placeOrder}>{placing ? "Placing order..." : `Place order · ${formatPrice(finalTotal)}`} <ArrowRight size={16} /></button>
            <small className="secure-note"><CheckCircle2 size={14} /> Pay at pickup · No online payment required</small>
          </aside>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// 6. MY ORDERS, RATINGS & PRINTABLE RECEIPT MODAL
// ============================================================================
function getOrderStatusMessage(order) {
  if (order.status === "READY") return "Your food is ready. Please collect it at the counter.";
  if (order.status === "COMPLETED") return "Collected. Enjoy your meal!";
  if (order.status === "REJECTED") return "This order was rejected by the canteen.";
  if (order.status === "CANCELLED") return "This order was cancelled.";
  const ahead = order.queueAhead || 0;
  return `Estimated wait: ${Math.max(3, ahead * 3 + 3)} minutes · ${ahead} orders ahead`;
}

function OrdersPage({ onToast, onReorder }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("ALL");
  const [receiptOrder, setReceiptOrder] = useState(null);

  const loadOrders = () => api.get("/orders/mine").then((res) => setOrders(res.data)).catch(() => onToast("Unable to load orders")).finally(() => setLoading(false));

  useEffect(() => {
    loadOrders();
    const timer = setInterval(loadOrders, 10000);
    return () => clearInterval(timer);
  }, []);

  async function cancelOrder(id) {
    try { await api.patch(`/orders/${id}/cancel`); onToast("Order cancelled"); loadOrders(); }
    catch (err) { onToast(err.response?.data?.message || "Unable to cancel order"); }
  }

  async function rateOrder(id, rating, review) {
    try { await api.post(`/orders/${id}/rate`, { rating, review }); onToast("Thanks for rating your meal!"); loadOrders(); }
    catch (err) { onToast(err.response?.data?.message || "Could not submit rating"); }
  }

  const readyOrders = orders.filter((o) => o.status === "READY");
  const validOrders = orders.filter((o) => o.status !== "CANCELLED" && o.status !== "REJECTED");
  const totalSpent = validOrders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);
  const totalSaved = validOrders.reduce((sum, o) => sum + (o.discountAmount || 0), 0);
  const activeCount = orders.filter((o) => ACTIVE_STATUSES.includes(o.status)).length;
  const filteredOrders = orders.filter((o) => filter === "ACTIVE" ? ACTIVE_STATUSES.includes(o.status) : filter === "COMPLETED" ? o.status === "COMPLETED" : filter === "CLOSED" ? (o.status === "CANCELLED" || o.status === "REJECTED") : true);

  return (
    <div className="page-wrap">
      <div className="page-title title-with-action">
        <div><div className="eyebrow">YOUR FOOD JOURNEY</div><h1>My orders<span>.</span></h1><p>Track kitchen progress live, view receipts, and rate completed meals.</p></div>
        <button className="button button-light" onClick={loadOrders}><RefreshCw size={16} /> Refresh</button>
      </div>
      {readyOrders.length > 0 && (
        <div className="ready-banner"><BellRing size={19} /><div><b>Ready for counter pickup!</b><span>Order {readyOrders.map((o) => o.orderNumber).join(", ")} is hot and waiting at the counter.</span></div></div>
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
          {[["ALL", "All orders"], ["ACTIVE", "Active"], ["COMPLETED", "Completed"], ["CLOSED", "Cancelled / Rejected"]].map(([k, l]) => (
            <button key={k} onClick={() => setFilter(k)} className={`category-pill ${filter === k ? "selected" : ""}`}>{l}</button>
          ))}
        </div>
      )}
      {loading ? <div className="empty-panel">Loading your orders...</div> : filteredOrders.length === 0 ? (
        <div className="empty-panel"><ClipboardList size={38} /><h2>{orders.length === 0 ? "No orders yet" : "No orders in this filter"}</h2><p>{orders.length === 0 ? "Your next favourite meal is just a few clicks away." : "Try switching order filter above."}</p><Link to="/" className="button button-dark">Explore menu</Link></div>
      ) : (
        <div className="orders-list">{filteredOrders.map((order) => <OrderCard key={order._id} order={order} onCancel={cancelOrder} onReorder={onReorder} onRate={rateOrder} onReceipt={() => setReceiptOrder(order)} />)}</div>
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

  return (
    <article className="order-card">
      <div className="order-top">
        <div><span className="eyebrow">ORDER NUMBER</span><h3>{order.orderNumber}</h3><small>{new Date(order.createdAt).toLocaleString()}{order.pickupSlot ? ` · Pickup: ${order.pickupSlot}` : ""}</small></div>
        <div className="order-top-right">
          {order.couponCode && <span className="coupon-used-badge">{order.couponCode} (-{formatPrice(order.discountAmount)})</span>}
          <span className={`status status-${order.status.toLowerCase()}`}>{order.status}</span>
        </div>
      </div>
      <div className="order-products">{order.items.map((item, idx) => <span key={idx}>{item.name} × {item.quantity}</span>)}</div>
      {order.note && <div className="order-note-box">Note: “{order.note}”</div>}
      {order.status !== "REJECTED" && order.status !== "CANCELLED" && (
        <div className="progress-track">
          {PROGRESS_STEPS.map((step, i) => <div key={step} className={`progress-step ${i <= stepIndex ? "done" : ""}`}><span /><small>{step}</small></div>)}
        </div>
      )}
      {order.status === "COMPLETED" && (
        <div className="rating-section">
          {order.rating ? (
            <div className="rated-summary">
              <span className="stars-row">{[1, 2, 3, 4, 5].map((n) => <Star key={n} size={14} fill={n <= order.rating ? "#e6a700" : "none"} color={n <= order.rating ? "#e6a700" : "#c5c9be"} />)}</span>
              <span>Rated {order.rating}/5{order.review ? ` · “${order.review}”` : ""}</span>
            </div>
          ) : !showRateBox ? (
            <button type="button" className="text-button" onClick={() => setShowRateBox(true)}>★ Rate this order</button>
          ) : (
            <div className="rate-form">
              <div className="stars-picker">{[1, 2, 3, 4, 5].map((n) => <button key={n} type="button" onClick={() => setStars(n)}><Star size={18} fill={n <= stars ? "#e6a700" : "none"} color={n <= stars ? "#e6a700" : "#a9afa2"} /></button>)}</div>
              <input placeholder="Optional short feedback..." value={review} onChange={(e) => setReview(e.target.value)} />
              <button type="button" className="mini-button dark" onClick={() => { onRate(order._id, stars, review); setShowRateBox(false); }}>Submit</button>
            </div>
          )}
        </div>
      )}
      <div className="order-bottom">
        <div><b>{formatPrice(order.totalAmount)}</b><small>{getOrderStatusMessage(order)}</small></div>
        <div className="order-card-actions">
          <button className="mini-button light-btn" onClick={onReceipt}><Receipt size={12} /> Receipt</button>
          {order.status === "PENDING" && <button className="text-button danger" onClick={() => onCancel(order._id)}>Cancel</button>}
          <button className="mini-button green" onClick={() => onReorder(order)}><RotateCcw size={12} /> Order again</button>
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
          <div className="receipt-brand-head"><BrandLogo size={32} /><div><div className="eyebrow">CAMPUSBITE TOKEN RECEIPT</div><small>Campus Canteen Pre-Ordering</small></div></div>
          <div className="modal-title-row"><h2>Order {order.orderNumber}</h2><span className={`status status-${order.status.toLowerCase()}`}>{order.status}</span></div>
          <p className="receipt-meta">Placed: {new Date(order.createdAt).toLocaleString()}<br />Pickup Slot: {order.pickupSlot || "ASAP (10–15 mins)"}</p>
          <div className="receipt-lines">{order.items.map((item, idx) => <div key={idx} className="receipt-line"><span>{item.name} × {item.quantity}</span><b>{formatPrice(item.price * item.quantity)}</b></div>)}</div>
          <div className="summary-line"><span>Subtotal</span><b>{formatPrice(subtotal)}</b></div>
          {order.discountAmount > 0 && <div className="summary-line discount-line"><span>Coupon ({order.couponCode})</span><b>-{formatPrice(order.discountAmount)}</b></div>}
          <div className="summary-total"><span>Amount Payable at Counter</span><b>{formatPrice(order.totalAmount)}</b></div>
          <div className="modal-actions">
            <button type="button" className="button button-light modal-add-btn" onClick={() => window.print()}><Printer size={15} /> Print receipt</button>
            <button type="button" className="button button-dark modal-add-btn" onClick={onClose}>Done</button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 7. ADMIN KITCHENDESK DASHBOARD & FOOD MANAGEMENT
// ============================================================================
const INITIAL_FOOD_FORM = { name: "", category: "Snacks", price: "", prepTime: "8", spiceLevel: "Mild", calories: "250", tagsText: "", description: "", image: "", available: true };

function AdminPage({ onToast }) {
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
      const [oRes, fRes, sRes] = await Promise.all([api.get("/orders"), api.get("/foods?all=true"), api.get("/orders/stats/summary")]);
      setOrders(oRes.data); setFoods(fRes.data); setStats(sRes.data);
    } catch { onToast("Could not load admin data. Please sign in again if needed."); }
    finally { setLoading(false); }
  }

  useEffect(() => {
    loadDashboard();
    const timer = setInterval(loadDashboard, 10000);
    return () => clearInterval(timer);
  }, []);

  async function updateOrderStatus(id, status) {
    try { await api.patch(`/orders/${id}/status`, { status }); onToast(`Order updated to ${status}`); loadDashboard(); }
    catch (err) { onToast(err.response?.data?.message || "Status update failed"); }
  }

  async function saveFood(e) {
    e.preventDefault();
    const payload = {
      name: form.name, category: form.category, price: Number(form.price),
      prepTime: Math.max(1, Number(form.prepTime) || 8), spiceLevel: form.spiceLevel || "Mild",
      calories: Math.max(0, Number(form.calories) || 0), tags: form.tagsText.split(",").map((s) => s.trim()).filter(Boolean),
      description: form.description, image: form.image, available: form.available,
    };
    try {
      if (editingId) { await api.put(`/foods/${editingId}`, payload); onToast("Food item updated"); }
      else { await api.post("/foods", payload); onToast("Food item added"); }
      setEditingId(null); setForm(INITIAL_FOOD_FORM); loadDashboard();
    } catch (err) { onToast(err.response?.data?.message || "Could not save food item"); }
  }

  function startEditFood(food) {
    setEditingId(food._id);
    setForm({ name: food.name, category: food.category, price: food.price, prepTime: String(food.prepTime || 8), spiceLevel: food.spiceLevel || "Mild", calories: String(food.calories || 250), tagsText: (food.tags || []).join(", "), description: food.description || "", image: food.image || "", available: food.available });
    setTab("menu");
  }

  async function deleteFood(id) {
    if (!confirm("Delete this food item?")) return;
    try { await api.delete(`/foods/${id}`); onToast("Food item deleted"); loadDashboard(); }
    catch (err) { onToast(err.response?.data?.message || "Delete failed"); }
  }

  async function toggleFoodAvailability(food) {
    try { await api.put(`/foods/${food._id}`, { ...food, available: !food.available }); loadDashboard(); }
    catch { onToast("Could not update availability"); }
  }

  function renderOrderActions(order) {
    if (order.status === "PENDING") return <><button className="mini-button green" onClick={() => updateOrderStatus(order._id, "ACCEPTED")}>Accept</button><button className="mini-button red" onClick={() => updateOrderStatus(order._id, "REJECTED")}>Reject</button></>;
    if (order.status === "ACCEPTED") return <button className="mini-button dark" onClick={() => updateOrderStatus(order._id, "PREPARING")}>Start preparing</button>;
    if (order.status === "PREPARING") return <button className="mini-button green" onClick={() => updateOrderStatus(order._id, "READY")}>Mark ready</button>;
    if (order.status === "READY") return <button className="mini-button dark" onClick={() => updateOrderStatus(order._id, "COMPLETED")}>Complete</button>;
    return <span className="muted">—</span>;
  }

  const activeOrders = orders.filter((o) => ACTIVE_STATUSES.includes(o.status));
  const filteredOrders = orders.filter((o) => {
    const matchesStatus = orderFilter === "ALL" || (orderFilter === "ACTIVE" ? ACTIVE_STATUSES.includes(o.status) : o.status === orderFilter);
    const q = orderSearch.trim().toLowerCase();
    const matchesSearch = !q || o.orderNumber.toLowerCase().includes(q) || (o.user?.name || "").toLowerCase().includes(q) || (o.items || []).some((i) => i.name.toLowerCase().includes(q));
    return matchesStatus && matchesSearch;
  });

  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <div className="admin-brand"><BrandLogo size={34} /><div><b>Campus<span className="brand-accent">Bite</span></b><small className="admin-sub-brand">KitchenDesk</small></div></div>
        <span className="sidebar-label">WORKSPACE</span>
        <button className={tab === "orders" ? "side-link chosen" : "side-link"} onClick={() => setTab("orders")}><LayoutDashboard size={17} /><span>Overview &amp; orders</span></button>
        <button className={tab === "menu" ? "side-link chosen" : "side-link"} onClick={() => setTab("menu")}><Utensils size={17} /><span>Food management</span></button>
        <div className="sidebar-bottom"><span className="admin-avatar">A</span><span><b>Canteen Admin</b><small>Administrator</small></span></div>
      </aside>

      <section className="admin-main">
        <div className="admin-header">
          <div><div className="eyebrow">CANTEEN CONTROL CENTRE</div><h1>{tab === "orders" ? "Good day, Admin." : "Food management."}</h1><p>{tab === "orders" ? "Review incoming orders and keep the campus queue moving." : "Keep your menu fresh and up to date."}</p></div>
          <button className="button button-light" onClick={loadDashboard}><RefreshCw size={16} /> Refresh</button>
        </div>
        {loading ? <div className="empty-panel">Loading dashboard...</div> : tab === "orders" ? (
          <>
            <div className="stats-grid">
              <div className="stat-card"><span className="stat-icon"><ClipboardList /></span><span>Today&apos;s orders</span><b>{stats.todayOrders || 0}</b></div>
              <div className="stat-card"><span className="stat-icon"><Clock3 /></span><span>Active orders</span><b>{activeOrders.length}</b></div>
              <div className="stat-card"><span className="stat-icon"><ShoppingBag /></span><span>Today&apos;s sales</span><b>{formatPrice(stats.todaySales)}</b></div>
              <div className="stat-card"><span className="stat-icon"><Star /></span><span>{stats.ratingCount ? `Rating (${stats.ratingCount})` : "Completed"}</span><b>{stats.avgRating ? `${stats.avgRating} ★` : (stats.completed || 0)}</b></div>
            </div>
            {Array.isArray(stats.topItems) && stats.topItems.length > 0 && (
              <div className="top-items-strip"><span className="eyebrow">TOP ORDERED TODAY:</span>{stats.topItems.map((it) => <span key={it.name} className="top-item-pill">{it.name} × {it.quantity}</span>)}</div>
            )}
            <div className="admin-section-head"><div><h2>Live orders ({filteredOrders.length})</h2><p>Filter by status or search by order number, student, or dish.</p></div><span className="live-indicator">● LIVE UPDATES</span></div>
            <div className="admin-order-toolbar">
              <div className="category-row compact">{["ALL", "PENDING", "ACTIVE", "READY", "COMPLETED"].map((s) => <button key={s} onClick={() => setOrderFilter(s)} className={`category-pill ${orderFilter === s ? "selected" : ""}`}>{s}</button>)}</div>
              <div className="search-box"><Search size={16} /><input placeholder="Search order / student..." value={orderSearch} onChange={(e) => setOrderSearch(e.target.value)} />{orderSearch && <button onClick={() => setOrderSearch("")}><X size={14} /></button>}</div>
            </div>
            <div className="admin-orders">
              {filteredOrders.map((order) => (
                <div className="admin-order" key={order._id}>
                  <div className="admin-order-id"><b>{order.orderNumber}</b><small>{order.user?.name || "Student"} · {new Date(order.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</small>{order.pickupSlot && <small className="slot-tag">Slot: {order.pickupSlot}</small>}</div>
                  <div className="admin-order-items">
                    {order.items.map((item, idx) => <span key={idx}>{item.name} × {item.quantity}</span>)}
                    {order.note && <em className="admin-order-note">Note: {order.note}</em>}
                    {order.couponCode && <small className="slot-tag">Coupon: {order.couponCode} (-{formatPrice(order.discountAmount)})</small>}
                    {order.rating && <small className="slot-tag">Rated {order.rating}★{order.review ? ` — "${order.review}"` : ""}</small>}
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
              <label>Food name<input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Paneer Roll" /></label>
              <div className="form-two">
                <label>Category<select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>{FOOD_CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select></label>
                <label>Price (₹)<input type="number" min="1" required value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} /></label>
              </div>
              <div className="form-two">
                <label>Prep time (mins)<input type="number" min="1" value={form.prepTime} onChange={(e) => setForm({ ...form, prepTime: e.target.value })} /></label>
                <label>Calories (kcal)<input type="number" min="0" value={form.calories} onChange={(e) => setForm({ ...form, calories: e.target.value })} /></label>
              </div>
              <div className="form-two">
                <label>Style / Spice<select value={form.spiceLevel} onChange={(e) => setForm({ ...form, spiceLevel: e.target.value })}>{["Mild", "Medium", "Spicy", "Sweet", "Hot", "Chilled"].map((s) => <option key={s}>{s}</option>)}</select></label>
                <label>Tags (comma sep.)<input value={form.tagsText} onChange={(e) => setForm({ ...form, tagsText: e.target.value })} placeholder="Popular, Spicy" /></label>
              </div>
              <label>Description<textarea rows="3" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></label>
              <label>Image URL<input value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} placeholder="https://... or /images/..." /></label>
              <label className="check-label"><input type="checkbox" checked={form.available} onChange={(e) => setForm({ ...form, available: e.target.checked })} /> Available for ordering</label>
              <button className="button button-dark full-button">{editingId ? "Save changes" : "Add to menu"} <Plus size={16} /></button>
              {editingId && <button type="button" className="button button-light full-button" onClick={() => { setEditingId(null); setForm(INITIAL_FOOD_FORM); }}>Cancel edit</button>}
            </form>
            <div className="food-admin-list">
              <div className="admin-section-head"><div><h2>Menu items</h2><p>{foods.length} items in your canteen menu</p></div></div>
              {foods.map((food) => (
                <div className="food-admin-row" key={food._id}>
                  <img src={food.image || IMG_FALLBACK} onError={(e) => { e.currentTarget.src = IMG_FALLBACK; }} alt={food.name} />
                  <div><b>{food.name}</b><small>{food.category} · {formatPrice(food.price)} · ~{food.prepTime || 8} min · {food.spiceLevel || "Mild"}</small><span className={food.available ? "available-text" : "unavailable-text"}>{food.available ? "Available" : "Unavailable"}</span></div>
                  <div className="food-admin-actions">
                    <button className="icon-button" title="Edit" onClick={() => startEditFood(food)}>✎</button>
                    <button className="icon-button" title="Toggle availability" onClick={() => toggleFoodAvailability(food)}><RefreshCw size={15} /></button>
                    <button className="icon-button danger" title="Delete" onClick={() => deleteFood(food._id)}><Trash2 size={15} /></button>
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

// ============================================================================
// 8. ROOT APP & ROUTER
// ============================================================================
function loadSavedJson(key, fallback) {
  try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : fallback; }
  catch { return fallback; }
}

function App() {
  const [user, setUser] = useState(() => loadSavedJson("canteen_user", null));
  const [cart, setCart] = useState(() => loadSavedJson("canteen_cart", []));
  const [favorites, setFavorites] = useState(() => loadSavedJson("canteen_favorites", []));
  const [draftNote, setDraftNote] = useState(() => localStorage.getItem("canteen_draft_note") || "");
  const [toast, setToast] = useState("");
  const navigate = useNavigate();

  useEffect(() => localStorage.setItem("canteen_cart", JSON.stringify(cart)), [cart]);
  useEffect(() => localStorage.setItem("canteen_favorites", JSON.stringify(favorites)), [favorites]);
  useEffect(() => localStorage.setItem("canteen_draft_note", draftNote), [draftNote]);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), 2600);
    return () => clearTimeout(t);
  }, [toast]);

  function handleLogin(data) {
    localStorage.setItem("canteen_token", data.token);
    localStorage.setItem("canteen_user", JSON.stringify(data.user));
    setUser(data.user);
    navigate(data.user.role === "ADMIN" ? "/admin" : "/");
  }

  function handleLogout() {
    localStorage.removeItem("canteen_token");
    localStorage.removeItem("canteen_user");
    setUser(null); setCart([]); setDraftNote("");
    navigate("/");
  }

  function addToCart(food, qty = 1, customText = "") {
    setCart((old) => {
      const found = old.find((x) => x._id === food._id);
      return found ? old.map((x) => x._id === food._id ? { ...x, quantity: x.quantity + qty } : x) : [...old, { ...food, quantity: qty }];
    });
    if (customText.trim()) setDraftNote((prev) => `${prev ? `${prev}; ` : ""}${food.name}: ${customText.trim()}`.slice(0, 300));
    setToast(`${food.name} added to cart`);
  }

  function changeCartQty(id, delta) {
    setCart((old) => old.map((x) => x._id === id ? { ...x, quantity: x.quantity + delta } : x).filter((x) => x.quantity > 0));
  }

  function removeFromCart(id) { setCart((old) => old.filter((x) => x._id !== id)); setToast("Item removed from cart"); }
  function clearCart() { setCart([]); setDraftNote(""); }

  function toggleFavorite(food) {
    setFavorites((old) => {
      if (old.includes(food._id)) { setToast(`Removed ${food.name} from favorites`); return old.filter((id) => id !== food._id); }
      setToast(`Saved ${food.name} to favorites`); return [...old, food._id];
    });
  }

  async function reorderItems(order) {
    try {
      const { data: liveFoods } = await api.get("/foods");
      const foodMap = new Map(liveFoods.map((f) => [String(f._id), f]));
      let added = 0; let skipped = 0;
      setCart((old) => {
        const next = [...old];
        for (const item of order.items || []) {
          const live = foodMap.get(String(item.foodId));
          if (!live || !live.available) { skipped += 1; continue; }
          added += 1;
          const idx = next.findIndex((x) => String(x._id) === String(live._id));
          if (idx >= 0) next[idx] = { ...next[idx], quantity: next[idx].quantity + item.quantity };
          else next.push({ ...live, quantity: item.quantity });
        }
        return next;
      });
      if (added > 0) { setToast(skipped ? `Added ${added} items (${skipped} unavailable)` : "Order items added to cart"); navigate("/cart"); }
      else setToast("Items from this order are currently unavailable");
    } catch { setToast("Could not check item availability right now"); }
  }

  const cartCount = cart.reduce((s, x) => s + x.quantity, 0);
  const cartTotal = cart.reduce((s, x) => s + x.price * x.quantity, 0);

  return (
    <div className="app-shell">
      <Navbar user={user} cartCount={cartCount} onLogout={handleLogout} />
      <main className="main-content">
        <Routes>
          <Route path="/" element={<MenuPage cart={cart} cartCount={cartCount} cartTotal={cartTotal} favorites={favorites} onToggleFavorite={toggleFavorite} onAdd={addToCart} onChangeQty={changeCartQty} />} />
          <Route path="/login" element={user ? <Navigate to={user.role === "ADMIN" ? "/admin" : "/"} /> : <AuthPage onLogin={handleLogin} />} />
          <Route path="/register" element={user ? <Navigate to="/" /> : <AuthPage onLogin={handleLogin} register />} />
          <Route path="/cart" element={user ? <CartPage cart={cart} onChangeQty={changeCartQty} onRemove={removeFromCart} onClear={clearCart} draftNote={draftNote} setDraftNote={setDraftNote} onToast={setToast} /> : <Navigate to="/login" />} />
          <Route path="/orders" element={user ? <OrdersPage onToast={setToast} onReorder={reorderItems} /> : <Navigate to="/login" />} />
          <Route path="/admin" element={user && user.role === "ADMIN" ? <AdminPage onToast={setToast} /> : <Navigate to="/login" />} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </main>
      <footer className="footer">
        <span>© 2026 CampusBite</span>
        <span>Use code <b>CAMPUS10</b> or <b>BREAK20</b> at checkout ♥</span>
        <span>Fresh food. Less waiting.</span>
      </footer>
      <MobileBottomNav user={user} cartCount={cartCount} />
      {toast && <div className="toast"><CheckCircle2 size={18} />{toast}</div>}
    </div>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>
);
