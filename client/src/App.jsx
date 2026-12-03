import React, { useEffect, useMemo, useState } from "react";
import { Routes, Route, Navigate, Link, useNavigate, useLocation } from "react-router-dom";
import {
  ShoppingBag, Search, Clock3, CheckCircle2, LayoutDashboard, Utensils,
  ClipboardList, LogOut, Plus, Minus, Trash2, X, ArrowRight, Leaf,
  RefreshCw, Heart, Flame, Sparkles, RotateCcw, Menu, User, SlidersHorizontal,
  Tag, Star, Receipt, Printer, BellRing
} from "lucide-react";
import api from "./api";

const money = (n) => `₹${Number(n || 0).toFixed(0)}`;
const imgFallback = "/images/food-fallback.svg";
const categories = ["All", "Favorites", "Snacks", "Meals", "Drinks", "Desserts", "Combos"];
const formCategories = ["Snacks", "Meals", "Drinks", "Desserts", "Combos"];
const pickupSlots = [
  "ASAP (10–15 mins)",
  "Morning Break (10:45 AM)",
  "Lunch Break (12:45 PM)",
  "Afternoon Break (3:15 PM)",
  "Evening (4:45 PM)",
];
const customAddons = ["Extra green chutney", "Less spicy", "No onions", "Extra butter/cheese", "Pack takeaway"];

const sampleFoods = [
  { _id: "demo1", name: "Classic Vada Pav", category: "Snacks", price: 20, description: "Mumbai's favourite spiced potato vada in a soft pav with green & dry garlic chutneys and fried chili.", image: "/images/vada-pav.jpg", available: true, prepTime: 4, tags: ["Popular", "Spicy"], spiceLevel: "Spicy", calories: 290, isVeg: true },
  { _id: "demo2", name: "Samosa (2 pcs)", category: "Snacks", price: 25, description: "Golden crispy pastry filled with spiced potato and peas, served with tamarind chutney.", image: "https://images.unsplash.com/photo-1601050690597-df0568f70950?w=700&q=80", available: true, prepTime: 4, tags: ["Popular", "Crispy"], spiceLevel: "Medium", calories: 320, isVeg: true },
  { _id: "demo3", name: "Veg Cheese Sandwich", category: "Snacks", price: 55, description: "Grilled triple-layer sandwich stuffed with fresh veggies, melted cheese, and mint mayo.", image: "https://images.unsplash.com/photo-1528735602780-2552fd46c7af?w=700&q=80", available: true, prepTime: 6, tags: ["Cheesy"], spiceLevel: "Mild", calories: 380, isVeg: true },
  { _id: "demo4", name: "Paneer Kathi Roll", category: "Snacks", price: 85, description: "Char-grilled spiced paneer cubes, crunchy onions, and mint sauce wrapped in flaky paratha.", image: "https://images.unsplash.com/photo-1626700051175-6818013e1d4f?w=700&q=80", available: true, prepTime: 8, tags: ["Popular", "Filling"], spiceLevel: "Medium", calories: 440, isVeg: true },
  { _id: "demo5", name: "Masala Maggi Bowl", category: "Snacks", price: 45, description: "Steaming hot hostel-style masala noodles tossed with sweet corn, peas, and butter.", image: "https://images.unsplash.com/photo-1612929633738-8fe44f7ec841?w=700&q=80", available: true, prepTime: 6, tags: ["Student Fav", "Quick"], spiceLevel: "Medium", calories: 340, isVeg: true },
  { _id: "demo6", name: "Cheese Garlic Toast", category: "Snacks", price: 60, description: "Toasted herb-garlic bread topped with bubbling melted mozzarella and chili flakes (3 pcs).", image: "/images/cheese-garlic-toast.jpg", available: true, prepTime: 5, tags: ["Crispy", "Cheesy"], spiceLevel: "Mild", calories: 360, isVeg: true },
  { _id: "demo7", name: "Crispy Peri-Peri Fries", category: "Snacks", price: 55, description: "Golden thick-cut fries tossed in tangy peri-peri spice mix with ketchup and creamy mayo dip.", image: "/images/french-fries.jpg", available: true, prepTime: 5, tags: ["Popular", "Spicy"], spiceLevel: "Spicy", calories: 390, isVeg: true },
  { _id: "demo8", name: "Veg Manchurian Dry", category: "Snacks", price: 75, description: "Crispy vegetable dumplings tossed in wok-seared garlic, soy, and spring onion glaze.", image: "/images/veg-manchurian.jpg", available: true, prepTime: 8, tags: ["Spicy", "Crispy"], spiceLevel: "Spicy", calories: 350, isVeg: true },
  { _id: "demo9", name: "Masala Dosa", category: "Meals", price: 65, description: "Crispy golden rice crepe stuffed with spiced potato masala, coconut chutney, and hot sambar.", image: "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?w=700&q=80", available: true, prepTime: 9, tags: ["Popular", "South Indian"], spiceLevel: "Medium", calories: 420, isVeg: true },
  { _id: "demo10", name: "Veg Fried Rice", category: "Meals", price: 80, description: "Wok-tossed fragrant rice with crunchy vegetables, spring onions, and mild soy-garlic spices.", image: "https://images.unsplash.com/photo-1603133872878-684f208fb84b?w=700&q=80", available: true, prepTime: 10, tags: ["Filling"], spiceLevel: "Mild", calories: 480, isVeg: true },
  { _id: "demo11", name: "Pav Bhaji (2 Pav)", category: "Meals", price: 75, description: "Rich spiced vegetable mash topped with coriander and butter, served with two toasted pavs and onions.", image: "/images/pav-bhaji.jpg", available: true, prepTime: 8, tags: ["Popular", "Buttery"], spiceLevel: "Medium", calories: 510, isVeg: true },
  { _id: "demo12", name: "Chole Bhature", category: "Meals", price: 90, description: "Punjabi spiced chickpea curry paired with two fluffy golden bhature, pickled chili, and onion rings.", image: "/images/chole-bhature.jpg", available: true, prepTime: 10, tags: ["Popular", "Spicy"], spiceLevel: "Spicy", calories: 620, isVeg: true },
  { _id: "demo13", name: "Idli Sambar (3 pcs)", category: "Meals", price: 45, description: "Soft steamed rice cakes served with lentil vegetable sambar and fresh coconut chutney.", image: "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=700&q=80", available: true, prepTime: 5, tags: ["Light", "Quick"], spiceLevel: "Mild", calories: 270, isVeg: true },
  { _id: "demo14", name: "Schezwan Hakka Noodles", category: "Meals", price: 85, description: "Fiery Indo-Chinese stir-fried noodles with bell peppers, cabbage, and house Schezwan sauce.", image: "https://images.unsplash.com/photo-1585032226651-759b368d7246?w=700&q=80", available: true, prepTime: 10, tags: ["Spicy", "Filling"], spiceLevel: "Spicy", calories: 490, isVeg: true },
  { _id: "demo15", name: "Veg Biryani with Raita", category: "Meals", price: 110, description: "Aromatic basmati rice slow-cooked with saffron, veggies, cashews, and crispy onions with cool raita.", image: "/images/veg-biryani.jpg", available: true, prepTime: 10, tags: ["Popular", "Chef Special"], spiceLevel: "Medium", calories: 540, isVeg: true },
  { _id: "demo16", name: "Paneer Butter Masala & Naan", category: "Meals", price: 125, description: "Velvety tomato-cashew paneer gravy finished with cream, served with warm butter naan.", image: "/images/paneer-naan.jpg", available: true, prepTime: 12, tags: ["Chef Special", "Filling"], spiceLevel: "Mild", calories: 610, isVeg: true },
  { _id: "demo17", name: "Cold Coffee", category: "Drinks", price: 45, description: "Chilled thick blended coffee topped with chocolate drizzle for your break.", image: "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=700&q=80", available: true, prepTime: 3, tags: ["Popular", "Chilled"], spiceLevel: "Chilled", calories: 190, isVeg: true },
  { _id: "demo18", name: "Masala Tea", category: "Drinks", price: 10, description: "Freshly brewed Indian kadak chai infused with ginger, cardamom, and aromatic spices.", image: "https://images.unsplash.com/photo-1571934811356-5cc061b6821f?w=700&q=80", available: true, prepTime: 2, tags: ["Quick", "Hot"], spiceLevel: "Hot", calories: 90, isVeg: true },
  { _id: "demo19", name: "Mango Lassi", category: "Drinks", price: 50, description: "Thick creamy Alphonso mango yogurt lassi topped with crushed pistachios.", image: "/images/mango-lassi.jpg", available: true, prepTime: 3, tags: ["Popular", "Chilled"], spiceLevel: "Chilled", calories: 230, isVeg: true },
  { _id: "demo20", name: "Fresh Lime Soda", category: "Drinks", price: 30, description: "Zesty sparkling lime cooler with your choice of sweet & salted masala twist.", image: "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?w=700&q=80", available: true, prepTime: 2, tags: ["Quick", "Refreshing"], spiceLevel: "Chilled", calories: 85, isVeg: true },
  { _id: "demo21", name: "Oreo Thick Shake", category: "Drinks", price: 70, description: "Rich cookies-and-cream milkshake topped with whipped cream, chocolate syrup, and Oreo cookie.", image: "/images/oreo-shake.jpg", available: true, prepTime: 4, tags: ["Popular", "Sweet"], spiceLevel: "Chilled", calories: 380, isVeg: true },
  { _id: "demo22", name: "Chocolate Brownie", category: "Desserts", price: 40, description: "Rich dark chocolate fudge brownie, crisp on top and soft in the centre.", image: "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=700&q=80", available: true, prepTime: 2, tags: ["Popular", "Sweet"], spiceLevel: "Sweet", calories: 310, isVeg: true },
  { _id: "demo23", name: "Gulab Jamun (2 pcs)", category: "Desserts", price: 35, description: "Warm melt-in-mouth khoya dumplings soaked in fragrant saffron-cardamom sugar syrup.", image: "https://images.unsplash.com/photo-1666190092159-3171cf0fbb12?w=700&q=80", available: true, prepTime: 2, tags: ["Warm", "Sweet"], spiceLevel: "Sweet", calories: 280, isVeg: true },
  { _id: "demo24", name: "Brownie Fudge Sundae", category: "Desserts", price: 75, description: "Warm chocolate brownie layered with vanilla ice cream scoop and rich hot fudge drizzle.", image: "/images/chocolate-sundae.jpg", available: true, prepTime: 4, tags: ["Sweet", "Chef Special"], spiceLevel: "Sweet", calories: 430, isVeg: true },
  { _id: "demo25", name: "Vada Pav & Chai Combo", category: "Combos", price: 28, description: "One Classic Vada Pav with chutneys paired alongside a steaming glass of Masala Cutting Chai.", image: "/images/vada-pav-chai-combo.jpg", available: true, prepTime: 4, tags: ["Value Deal", "Popular"], spiceLevel: "Medium", calories: 380, isVeg: true },
  { _id: "demo26", name: "Dosa & Cold Coffee Combo", category: "Combos", price: 99, description: "Crispy Masala Dosa meal paired with a chilled glass of Cold Coffee.", image: "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?w=700&q=80", available: true, prepTime: 9, tags: ["Value Deal"], spiceLevel: "Medium", calories: 610, isVeg: true },
];

function BrandLogo({ size = 40 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true" className="brand-svg">
      <defs>
        <linearGradient id="cbBg" x1="8" y1="6" x2="56" y2="58" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#272e25" />
          <stop offset="100%" stopColor="#171b16" />
        </linearGradient>
        <linearGradient id="cbLime" x1="16" y1="16" x2="48" y2="48" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#e2f784" />
          <stop offset="100%" stopColor="#b7db42" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="60" height="60" rx="16" fill="url(#cbBg)" />
      <rect x="3" y="3" width="58" height="58" rx="15" stroke="#d7f06b" strokeOpacity="0.22" strokeWidth="1.5" />
      <path d="M32 11L46 17.5L32 24L18 17.5L32 11Z" fill="url(#cbLime)" />
      <path d="M44 18.5V25" stroke="#d7f06b" strokeWidth="2" strokeLinecap="round" />
      <circle cx="44" cy="25.8" r="1.7" fill="#d7f06b" />
      <path d="M16 41C16 32.163 23.163 25 32 25C40.837 25 48 32.163 48 41H16Z" fill="#ffffff" fillOpacity="0.96" />
      <path d="M23.5 36.5C25.2 32.2 28.6 29.8 33 29.4" stroke="#85a62b" strokeWidth="2.4" strokeLinecap="round" />
      <rect x="13" y="44" width="38" height="4.5" rx="2.25" fill="url(#cbLime)" />
    </svg>
  );
}

function App() {
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem("canteen_user") || "null"));
  const [cart, setCart] = useState(() => JSON.parse(localStorage.getItem("canteen_cart") || "[]"));
  const [favorites, setFavorites] = useState(() => JSON.parse(localStorage.getItem("canteen_favorites") || "[]"));
  const [draftNote, setDraftNote] = useState(() => localStorage.getItem("canteen_draft_note") || "");
  const [toast, setToast] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const nav = useNavigate();
  const loc = useLocation();

  useEffect(() => localStorage.setItem("canteen_cart", JSON.stringify(cart)), [cart]);
  useEffect(() => localStorage.setItem("canteen_favorites", JSON.stringify(favorites)), [favorites]);
  useEffect(() => localStorage.setItem("canteen_draft_note", draftNote), [draftNote]);
  useEffect(() => { setMobileMenuOpen(false); }, [loc.pathname]);
  useEffect(() => {
    if (toast) {
      const t = setTimeout(() => setToast(""), 2600);
      return () => clearTimeout(t);
    }
  }, [toast]);

  const logout = () => {
    localStorage.removeItem("canteen_token");
    localStorage.removeItem("canteen_user");
    setUser(null);
    setCart([]);
    setDraftNote("");
    nav("/");
  };

  const login = (data) => {
    localStorage.setItem("canteen_token", data.token);
    localStorage.setItem("canteen_user", JSON.stringify(data.user));
    setUser(data.user);
    nav(data.user.role === "ADMIN" ? "/admin" : "/");
  };

  const add = (food, qty = 1, customText = "") => {
    setCart((old) => {
      const found = old.find((x) => x._id === food._id);
      return found
        ? old.map((x) => (x._id === food._id ? { ...x, quantity: x.quantity + qty } : x))
        : [...old, { ...food, quantity: qty }];
    });
    if (customText.trim()) {
      setDraftNote((prev) => {
        const prefix = prev ? `${prev}; ` : "";
        return `${prefix}${food.name}: ${customText.trim()}`.slice(0, 300);
      });
    }
    setToast(`${food.name} added to cart`);
  };

  const changeQty = (id, delta) => {
    setCart((old) =>
      old.map((x) => (x._id === id ? { ...x, quantity: x.quantity + delta } : x)).filter((x) => x.quantity > 0)
    );
  };

  const removeFromCart = (id) => {
    setCart((old) => old.filter((x) => x._id !== id));
    setToast("Item removed from cart");
  };

  const clearCart = () => {
    setCart([]);
    setDraftNote("");
  };

  const toggleFavorite = (food) => {
    setFavorites((old) => {
      const exists = old.includes(food._id);
      setToast(exists ? `Removed ${food.name} from favorites` : `Saved ${food.name} to favorites`);
      return exists ? old.filter((id) => id !== food._id) : [...old, food._id];
    });
  };

  const reorderItems = async (order) => {
    try {
      const { data: liveFoods } = await api.get("/foods");
      const foodMap = new Map(liveFoods.map((f) => [String(f._id), f]));
      let addedCount = 0;
      let skippedCount = 0;

      setCart((old) => {
        const next = [...old];
        for (const item of order.items || []) {
          const live = foodMap.get(String(item.foodId));
          if (!live || !live.available) {
            skippedCount += 1;
            continue;
          }
          addedCount += 1;
          const idx = next.findIndex((x) => String(x._id) === String(live._id));
          if (idx >= 0) {
            next[idx] = { ...next[idx], quantity: next[idx].quantity + item.quantity };
          } else {
            next.push({ ...live, quantity: item.quantity });
          }
        }
        return next;
      });

      if (addedCount > 0) {
        toast(skippedCount ? `Added ${addedCount} items (${skippedCount} unavailable)` : "Order items added to cart");
        nav("/cart");
      } else {
        toast("Items from this order are currently unavailable");
      }
    } catch {
      toast("Could not check item availability right now");
    }
  };

  const count = cart.reduce((s, x) => s + x.quantity, 0);
  const cartTotal = cart.reduce((s, x) => s + x.price * x.quantity, 0);

  return (
    <div className="app-shell">
      <header className="topbar">
        <Link to="/" className="brand">
          <BrandLogo size={40} />
          <span className="brand-wordmark">
            <span className="brand-name">Campus<span className="brand-accent">Bite</span></span>
            <small>CAMPUS CANTEEN · PRE-ORDER</small>
          </span>
        </Link>
        <nav className="main-nav">
          {user?.role !== "ADMIN" && (
            <>
              <Link className={loc.pathname === "/" ? "active" : ""} to="/">Menu</Link>
              {user && <Link className={loc.pathname === "/orders" ? "active" : ""} to="/orders">My orders</Link>}
            </>
          )}
          {user?.role === "ADMIN" && <Link className="active" to="/admin">Admin dashboard</Link>}
        </nav>
        <div className="top-actions">
          {user?.role !== "ADMIN" && (
            <Link to="/cart" className="cart-button">
              <ShoppingBag size={18} /><span>Cart</span>{count > 0 && <b>{count}</b>}
            </Link>
          )}
          {user ? (
            <div className="user-chip">
              <span className="avatar">{user.name?.[0]?.toUpperCase()}</span>
              <span className="user-name">{user.name?.split(" ")[0]}</span>
              <button className="icon-button" title="Log out" onClick={logout}><LogOut size={17} /></button>
            </div>
          ) : (
            <Link className="button button-dark button-small desktop-login" to="/login">
              Log in <ArrowRight size={15} />
            </Link>
          )}
          <button
            className="icon-button mobile-menu-toggle"
            aria-label="Toggle navigation menu"
            onClick={() => setMobileMenuOpen((v) => !v)}
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </header>

      {mobileMenuOpen && (
        <div className="mobile-drawer">
          {user?.role !== "ADMIN" && (
            <>
              <Link className={loc.pathname === "/" ? "active" : ""} to="/">Explore Menu</Link>
              <Link className={loc.pathname === "/cart" ? "active" : ""} to="/cart">Cart ({count})</Link>
              {user && <Link className={loc.pathname === "/orders" ? "active" : ""} to="/orders">My Orders</Link>}
            </>
          )}
          {user?.role === "ADMIN" && <Link className="active" to="/admin">Admin Dashboard</Link>}
          {!user ? (
            <div className="mobile-drawer-auth">
              <Link className="button button-dark full-button" to="/login">Log in</Link>
              <Link className="button button-light full-button" to="/register">Create account</Link>
            </div>
          ) : (
            <button className="button button-light full-button" onClick={logout}><LogOut size={15} /> Log out ({user.name})</button>
          )}
        </div>
      )}

      <main className="main-content">
        <Routes>
          <Route
            path="/"
            element={
              <MenuPage
                cart={cart}
                cartCount={count}
                cartTotal={cartTotal}
                favorites={favorites}
                toggleFavorite={toggleFavorite}
                add={add}
                changeQty={changeQty}
              />
            }
          />
          <Route path="/login" element={user ? <Navigate to={user.role === "ADMIN" ? "/admin" : "/"} /> : <AuthPage login={login} />} />
          <Route path="/register" element={user ? <Navigate to="/" /> : <AuthPage login={login} register />} />
          <Route
            path="/cart"
            element={
              <Protected user={user}>
                <CartPage
                  cart={cart}
                  changeQty={changeQty}
                  remove={removeFromCart}
                  clear={clearCart}
                  draftNote={draftNote}
                  setDraftNote={setDraftNote}
                  toast={setToast}
                />
              </Protected>
            }
          />
          <Route path="/orders" element={<Protected user={user}><OrdersPage toast={setToast} reorder={reorderItems} /></Protected>} />
          <Route path="/admin" element={user?.role === "ADMIN" ? <AdminPage toast={setToast} /> : <Navigate to="/login" />} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </main>

      <footer className="footer">
        <span>© 2026 CampusBite</span>
        <span>Use code <b>CAMPUS10</b> or <b>BREAK20</b> at checkout ♥</span>
        <span>Fresh food. Less waiting.</span>
      </footer>

      {user?.role !== "ADMIN" && (
        <nav className="mobile-bottom-nav" aria-label="Mobile navigation">
          <Link to="/" className={loc.pathname === "/" ? "active" : ""}>
            <Utensils size={18} /><span>Menu</span>
          </Link>
          <Link to="/cart" className={loc.pathname === "/cart" ? "active" : ""}>
            <span className="bottom-nav-icon">
              <ShoppingBag size={18} />
              {count > 0 && <b>{count}</b>}
            </span>
            <span>Cart</span>
          </Link>
          <Link to={user ? "/orders" : "/login"} className={loc.pathname === "/orders" ? "active" : ""}>
            <ClipboardList size={18} /><span>Orders</span>
          </Link>
          <Link to={user ? (user.role === "ADMIN" ? "/admin" : "/orders") : "/login"} className={loc.pathname === "/login" || loc.pathname === "/register" ? "active" : ""}>
            <User size={18} /><span>{user ? user.name?.split(" ")[0] : "Log in"}</span>
          </Link>
        </nav>
      )}

      {toast && <div className="toast"><CheckCircle2 size={18} />{toast}</div>}
    </div>
  );
}

function Protected({ user, children }) {
  return user ? <>{children}</> : <Navigate to="/login" />;
}

function MenuPage({ cart, cartCount, cartTotal, favorites, toggleFavorite, add, changeQty }) {
  const [foods, setFoods] = useState(sampleFoods);
  const [category, setCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [tagFilter, setTagFilter] = useState("All");
  const [sortBy, setSortBy] = useState("featured");
  const [queueInfo, setQueueInfo] = useState({ activeOrders: 0, estimatedWaitMinutes: 5 });
  const [selectedFood, setSelectedFood] = useState(null);

  useEffect(() => {
    api.get("/foods").then((r) => setFoods(r.data)).catch(() => {});
    api.get("/orders/queue-info").then((r) => setQueueInfo(r.data)).catch(() => {});
  }, []);

  const cartQtyMap = useMemo(() => {
    const map = new Map();
    for (const item of cart) map.set(item._id, item.quantity);
    return map;
  }, [cart]);

  const categoryCounts = useMemo(() => {
    const counts = { All: foods.length, Favorites: foods.filter((f) => favorites.includes(f._id)).length };
    for (const c of formCategories) counts[c] = foods.filter((f) => f.category === c).length;
    return counts;
  }, [foods, favorites]);

  const shown = useMemo(() => {
    const filtered = foods.filter((f) => {
      const catMatch =
        category === "All" ||
        (category === "Favorites" ? favorites.includes(f._id) : f.category === category);
      const textMatch = `${f.name} ${f.description} ${(f.tags || []).join(" ")} ${f.spiceLevel || ""}`
        .toLowerCase()
        .includes(search.toLowerCase());
      const tagMatch =
        tagFilter === "All" ||
        (tagFilter === "Quick" ? (f.prepTime || 8) <= 5 : (f.tags || []).includes(tagFilter));
      return catMatch && textMatch && tagMatch;
    });

    if (sortBy === "price-asc") return [...filtered].sort((a, b) => a.price - b.price);
    if (sortBy === "price-desc") return [...filtered].sort((a, b) => b.price - a.price);
    if (sortBy === "prep-asc") return [...filtered].sort((a, b) => (a.prepTime || 8) - (b.prepTime || 8));
    return filtered;
  }, [foods, category, favorites, search, tagFilter, sortBy]);

  return (
    <div>
      <section className="hero">
        <div className="hero-copy">
          <div className="eyebrow"><span className="eyebrow-dot" /> THE CAMPUS FOOD EXPERIENCE</div>
          <h1>Your break.<br /><em>Your favourite bite.</em></h1>
          <p>Skip the queue, not the good food. Pre-order hot snacks, North &amp; South Indian meals, combos, and chilled shakes straight from your campus canteen.</p>
          <div className="hero-cta-row">
            <a href="#menu" className="button button-dark">Explore {foods.length} dishes <ArrowRight size={17} /></a>
            <div className="live-queue-pill">
              <span className="live-dot" />
              <span><b>{queueInfo.activeOrders}</b> active in kitchen · ~{queueInfo.estimatedWaitMinutes} min wait</span>
            </div>
          </div>
          <div className="hero-meta">
            <span><Clock3 size={15} /> Break-slot pickup</span>
            <span><Tag size={15} /> Code CAMPUS10 (10% off)</span>
            <span><Sparkles size={15} /> {foods.length} fresh dishes</span>
          </div>
        </div>
        <div className="hero-showcase">
          <div className="hero-showcase-head">
            <span className="eyebrow"><span className="eyebrow-dot" /> TODAY&apos;S CANTEEN PICKS</span>
            <span className="hero-badge-pill">HOT &amp; FRESH · CANTEEN BITES</span>
          </div>
          <div className="hero-bento">
            {[
              { name: "Vada Pav & Chai Combo", label: "Vada Pav & Chai", price: "₹28", img: "/images/vada-pav-chai-combo.jpg" },
              { name: "Veg Biryani with Raita", label: "Veg Biryani", price: "₹110", img: "/images/veg-biryani.jpg" },
              { name: "Cheese Garlic Toast", label: "Garlic Toast", price: "₹60", img: "/images/cheese-garlic-toast.jpg" },
              { name: "Oreo Thick Shake", label: "Oreo Shake", price: "₹70", img: "/images/oreo-shake.jpg" },
            ].map((tile) => (
              <a
                key={tile.name}
                href="#menu"
                className="hero-bento-tile"
                onClick={(e) => {
                  const match = foods.find((f) => f.name === tile.name);
                  if (match) {
                    e.preventDefault();
                    setSelectedFood(match);
                  }
                }}
              >
                <img src={tile.img} onError={(e) => { e.currentTarget.src = imgFallback; }} alt={tile.label} />
                <div className="hero-bento-caption">
                  <span>{tile.label}</span>
                  <b>{tile.price}</b>
                </div>
              </a>
            ))}
          </div>
          <div className="hero-showcase-foot">
            <span className="note-icon"><Clock3 size={18} /></span>
            <div className="hero-foot-copy">
              <b>More break time, less waiting</b>
              <small>Pre-order before the bell rings &amp; pick up fresh</small>
            </div>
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
          {categories.map((c) => (
            <button key={c} onClick={() => setCategory(c)} className={`category-pill ${category === c ? "selected" : ""}`}>
              {c === "Favorites" ? "♥ Favorites" : c}
              <span className="pill-count">{categoryCounts[c] ?? 0}</span>
            </button>
          ))}
        </div>

        <div className="tag-filter-row">
          {["All", "Popular", "Quick", "Spicy", "Chef Special", "Value Deal"].map((t) => (
            <button key={t} onClick={() => setTagFilter(t)} className={`tag-chip ${tagFilter === t ? "active" : ""}`}>
              {t === "Spicy" && <Flame size={12} />}
              {t === "Quick" && <Clock3 size={12} />}
              {(t === "Popular" || t === "Chef Special") && <Sparkles size={12} />}
              <span>{t === "All" ? "All styles" : t === "Quick" ? "Under 5 min" : t}</span>
            </button>
          ))}
        </div>

        <div className="food-grid">
          {shown.map((food) => (
            <FoodCard
              key={food._id}
              food={food}
              qtyInCart={cartQtyMap.get(food._id) || 0}
              isFav={favorites.includes(food._id)}
              onToggleFav={() => toggleFavorite(food)}
              onOpen={() => setSelectedFood(food)}
              add={() => add(food)}
              changeQty={changeQty}
            />
          ))}
          {shown.length === 0 && (
            <div className="empty-state">
              No dishes match your current filters.{" "}
              <button className="text-button" onClick={() => { setCategory("All"); setTagFilter("All"); setSearch(""); }}>
                Reset filters
              </button>
            </div>
          )}
        </div>
      </section>

      <section className="promo-strip">
        <div className="promo-icon"><Tag size={22} /></div>
        <div>
          <b>Campus Promo Codes: CAMPUS10 · BREAK20 · COMBO15</b>
          <span>Apply a code in your cart for instant student discounts on break pre-orders.</span>
        </div>
        <span className="promo-tag">CAMPUS MADE EASY</span>
      </section>

      {cartCount > 0 && (
        <div className="floating-cart-bar">
          <div>
            <b>{cartCount} {cartCount === 1 ? "item" : "items"} in cart</b>
            <span>Subtotal {money(cartTotal)}</span>
          </div>
          <Link to="/cart" className="button button-dark button-small">
            Checkout <ArrowRight size={15} />
          </Link>
        </div>
      )}

      {selectedFood && (
        <DishModal
          food={selectedFood}
          isFav={favorites.includes(selectedFood._id)}
          onToggleFav={() => toggleFavorite(selectedFood)}
          onClose={() => setSelectedFood(null)}
          onAdd={(qty, customText) => { add(selectedFood, qty, customText); setSelectedFood(null); }}
        />
      )}
    </div>
  );
}

function FoodCard({ food, qtyInCart, isFav, onToggleFav, onOpen, add, changeQty }) {
  return (
    <article className={`food-card ${!food.available ? "unavailable" : ""}`}>
      <div className="food-image" onClick={onOpen} role="button" tabIndex={0} onKeyDown={(e) => e.key === "Enter" && onOpen()}>
        <img src={food.image || imgFallback} onError={(e) => { e.currentTarget.src = imgFallback; }} alt={food.name} loading="lazy" />
        <span className="food-category">{food.category}</span>
        <button
          type="button"
          className={`fav-button ${isFav ? "liked" : ""}`}
          aria-label={isFav ? "Remove from favorites" : "Save to favorites"}
          onClick={(e) => { e.stopPropagation(); onToggleFav(); }}
        >
          <Heart size={14} fill={isFav ? "currentColor" : "none"} />
        </button>
        <span className="prep-badge"><Clock3 size={11} /> ~{food.prepTime || 8}m</span>
        {food.spiceLevel && <span className={`spice-badge spice-${food.spiceLevel.toLowerCase()}`}>{food.spiceLevel}</span>}
        {!food.available && <span className="sold-out">Unavailable</span>}
      </div>
      <div className="food-info">
        <div className="food-title-row">
          <h3 onClick={onOpen}>
            <span className="veg-mark" title="Vegetarian"><span /></span>
            {food.name}
          </h3>
          <b>{money(food.price)}</b>
        </div>
        <p>{food.description}</p>
        <div className="food-tags">
          {Array.isArray(food.tags) && food.tags.slice(0, 2).map((tag) => <span key={tag}>{tag}</span>)}
          {food.calories ? <span className="cal-chip">{food.calories} kcal</span> : null}
        </div>
        {qtyInCart > 0 ? (
          <div className="card-stepper">
            <button type="button" onClick={() => changeQty(food._id, -1)} aria-label="Decrease quantity"><Minus size={14} /></button>
            <span>{qtyInCart} in cart</span>
            <button type="button" onClick={() => changeQty(food._id, 1)} aria-label="Increase quantity"><Plus size={14} /></button>
          </div>
        ) : (
          <button className="add-button" disabled={!food.available} onClick={add}>
            <Plus size={16} /> Add to cart
          </button>
        )}
      </div>
    </article>
  );
}

function DishModal({ food, isFav, onToggleFav, onClose, onAdd }) {
  const [qty, setQty] = useState(1);
  const [selectedAddons, setSelectedAddons] = useState([]);

  const toggleAddon = (label) => {
    setSelectedAddons((old) => (old.includes(label) ? old.filter((x) => x !== label) : [...old, label]));
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="dish-modal" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" aria-label="Close details" onClick={onClose}><X size={18} /></button>
        <img className="modal-image" src={food.image || imgFallback} onError={(e) => { e.currentTarget.src = imgFallback; }} alt={food.name} />
        <div className="modal-body">
          <div className="modal-meta-row">
            <span className="food-category inline">{food.category}</span>
            <span className="prep-inline"><Clock3 size={13} /> ~{food.prepTime || 8} mins</span>
            {food.calories ? <span className="prep-inline">· {food.calories} kcal</span> : null}
            <button type="button" className={`fav-pill ${isFav ? "liked" : ""}`} onClick={onToggleFav}>
              <Heart size={13} fill={isFav ? "currentColor" : "none"} /> {isFav ? "Saved" : "Save"}
            </button>
          </div>
          <div className="modal-title-row">
            <h2>{food.name}</h2>
            <b>{money(food.price)}</b>
          </div>
          <p>{food.description}</p>
          {Array.isArray(food.tags) && food.tags.length > 0 && (
            <div className="food-tags">{food.tags.map((t) => <span key={t}>{t}</span>)}</div>
          )}
          <div className="addon-section">
            <span className="eyebrow">CUSTOMIZE YOUR ORDER (OPTIONAL)</span>
            <div className="addon-chips">
              {customAddons.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  className={`tag-chip ${selectedAddons.includes(opt) ? "active" : ""}`}
                  onClick={() => toggleAddon(opt)}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>
          <div className="modal-actions">
            <div className="qty-control modal-qty">
              <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))}><Minus size={14} /></button>
              <b>{qty}</b>
              <button type="button" onClick={() => setQty((q) => Math.min(20, q + 1))}><Plus size={14} /></button>
            </div>
            <button className="button button-dark modal-add-btn" disabled={!food.available} onClick={() => onAdd(qty, selectedAddons.join(", "))}>
              {food.available ? `Add ${qty} · ${money(food.price * qty)}` : "Currently unavailable"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function AuthPage({ login, register = false }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const r = await api.post(register ? "/auth/register" : "/auth/login", register ? { name, email, password } : { email, password });
      login(r.data);
    } catch (err) {
      setError(err.response?.data?.message || "Cannot connect to server. Check that the backend is running.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth-layout">
      <div className="auth-art">
        <div className="eyebrow">WELCOME TO CAMPUSBITE</div>
        <h2>Good food<br /><em>on your time.</em></h2>
        <p>Your campus canteen, made simpler. Order ahead and make the most of your break.</p>
        <img src="/images/vada-pav-chai-combo.jpg" onError={(e) => { e.currentTarget.src = imgFallback; }} alt="CampusBite snacks" />
      </div>
      <form className="auth-card" onSubmit={submit}>
        <div className="eyebrow">{register ? "CREATE YOUR ACCOUNT" : "YOUR CAMPUS AWAITS"}</div>
        <h2>{register ? "Join CampusBite" : "Welcome back"}</h2>
        <p>{register ? "Create an account to start ordering." : "Log in to order your campus favourites."}</p>
        {register && (
          <label>Full name<input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" /></label>
        )}
        <label>Email address<input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" /></label>
        <label>Password<input type="password" minLength="6" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 6 characters" /></label>
        {error && <div className="form-error">{error}</div>}
        <button className="button button-dark full-button" disabled={busy}>
          {busy ? "Please wait..." : register ? "Create account" : "Log in"} <ArrowRight size={16} />
        </button>
        <div className="auth-switch">
          {register ? "Already have an account?" : "New to CampusBite?"}{" "}
          <Link to={register ? "/login" : "/register"}>{register ? "Log in" : "Create an account"}</Link>
        </div>
        <div className="demo-hint">Demo admin: admin@canteen.com / Admin@123</div>
      </form>
    </div>
  );
}

function CartPage({ cart, changeQty, remove, clear, draftNote, setDraftNote, toast }) {
  const [placing, setPlacing] = useState(false);
  const [pickupSlot, setPickupSlot] = useState(pickupSlots[0]);
  const [coupons, setCoupons] = useState([
    { code: "CAMPUS10", label: "10% off (up to ₹50)", minSubtotal: 0 },
    { code: "BREAK20", label: "₹20 off orders ₹100+", minSubtotal: 100 },
    { code: "COMBO15", label: "15% off orders ₹150+ (up to ₹60)", minSubtotal: 150 },
  ]);
  const [couponInput, setCouponInput] = useState("");
  const [appliedCode, setAppliedCode] = useState("");
  const nav = useNavigate();

  useEffect(() => {
    api.get("/orders/coupons").then((r) => setCoupons(r.data)).catch(() => {});
  }, []);

  const subtotal = cart.reduce((s, x) => s + x.price * x.quantity, 0);
  const estPrep = cart.reduce((m, x) => Math.max(m, x.prepTime || 8), 0);

  const previewDiscount = useMemo(() => {
    if (!appliedCode || !subtotal) return 0;
    if (appliedCode === "CAMPUS10") return Math.min(subtotal - 1, Math.min(50, Math.round(subtotal * 0.1)));
    if (appliedCode === "BREAK20" && subtotal >= 100) return Math.min(subtotal - 1, 20);
    if (appliedCode === "COMBO15" && subtotal >= 150) return Math.min(subtotal - 1, Math.min(60, Math.round(subtotal * 0.15)));
    return 0;
  }, [appliedCode, subtotal]);

  const finalTotal = Math.max(0, subtotal - previewDiscount);

  const applyCoupon = (raw) => {
    const code = String(raw || "").trim().toUpperCase();
    if (!code) return;
    const found = coupons.find((c) => c.code === code);
    if (!found) {
      toast("Invalid coupon code");
      return;
    }
    if (subtotal < found.minSubtotal) {
      toast(`${found.code} requires minimum order ₹${found.minSubtotal}`);
      return;
    }
    setAppliedCode(found.code);
    setCouponInput(found.code);
    toast(`Coupon ${found.code} applied!`);
  };

  const place = async () => {
    if (!cart.length) return;
    setPlacing(true);
    try {
      const r = await api.post("/orders", {
        items: cart.map((x) => ({ foodId: x._id, quantity: x.quantity })),
        note: draftNote,
        pickupSlot,
        couponCode: previewDiscount > 0 ? appliedCode : "",
      });
      clear();
      toast(`Order ${r.data.order.orderNumber} placed successfully`);
      nav("/orders");
    } catch (e) {
      toast(e.response?.data?.message || "Could not place order. Please try again.");
    } finally {
      setPlacing(false);
    }
  };

  return (
    <div className="page-wrap">
      <div className="page-title title-with-action">
        <div>
          <div className="eyebrow">ALMOST THERE</div>
          <h1>Your cart<span>.</span></h1>
          <p>Check your items, apply a campus promo code, and pick your break slot.</p>
        </div>
        {cart.length > 0 && (
          <button className="button button-light" onClick={clear}><Trash2 size={15} /> Clear cart</button>
        )}
      </div>
      {!cart.length ? (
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
                <img src={item.image || imgFallback} onError={(e) => { e.currentTarget.src = imgFallback; }} alt={item.name} />
                <div className="cart-item-info">
                  <b>{item.name}</b>
                  <span>{money(item.price)} each · ~{item.prepTime || 8} min prep</span>
                  <div className="qty-control">
                    <button onClick={() => changeQty(item._id, -1)} aria-label="Decrease quantity"><Minus size={14} /></button>
                    <b>{item.quantity}</b>
                    <button onClick={() => changeQty(item._id, 1)} aria-label="Increase quantity"><Plus size={14} /></button>
                  </div>
                </div>
                <div className="cart-item-end">
                  <strong>{money(item.price * item.quantity)}</strong>
                  <button className="icon-button danger" title="Remove item" onClick={() => remove(item._id)}>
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
                  <button type="button" className="mini-button red" onClick={() => { setAppliedCode(""); setCouponInput(""); }}>Remove</button>
                ) : (
                  <button type="button" className="mini-button dark" onClick={() => applyCoupon(couponInput)}>Apply</button>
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

            <div className="summary-line"><span>Subtotal</span><b>{money(subtotal)}</b></div>
            {previewDiscount > 0 && (
              <div className="summary-line discount-line"><span>Discount ({appliedCode})</span><b>-{money(previewDiscount)}</b></div>
            )}
            <div className="summary-line"><span>Est. kitchen prep</span><b>~{estPrep} mins</b></div>
            <div className="summary-line"><span>Pickup fee</span><b>Free</b></div>
            <div className="summary-total"><span>Total</span><b>{money(finalTotal)}</b></div>

            <label className="note-label">
              Pickup time slot
              <select value={pickupSlot} onChange={(e) => setPickupSlot(e.target.value)}>
                {pickupSlots.map((slot) => <option key={slot} value={slot}>{slot}</option>)}
              </select>
            </label>

            <label className="note-label">
              Note for the canteen
              <textarea value={draftNote} onChange={(e) => setDraftNote(e.target.value)} placeholder="Less spicy, extra chutney, no onions..." rows="3" />
            </label>

            <button className="button button-dark full-button" disabled={placing} onClick={place}>
              {placing ? "Placing order..." : `Place order · ${money(finalTotal)}`} <ArrowRight size={16} />
            </button>
            <small className="secure-note"><CheckCircle2 size={14} /> Pay at pickup · No online payment required</small>
          </aside>
        </div>
      )}
    </div>
  );
}

function OrdersPage({ toast, reorder }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("ALL");
  const [receiptOrder, setReceiptOrder] = useState(null);

  const load = () =>
    api
      .get("/orders/mine")
      .then((r) => setOrders(r.data))
      .catch(() => toast("Unable to load orders"))
      .finally(() => setLoading(false));

  useEffect(() => {
    load();
    const t = setInterval(load, 10000);
    return () => clearInterval(t);
  }, []);

  const cancel = async (id) => {
    try {
      await api.patch(`/orders/${id}/cancel`);
      toast("Order cancelled");
      load();
    } catch (e) {
      toast(e.response?.data?.message || "Unable to cancel order");
    }
  };

  const submitRating = async (id, rating, review) => {
    try {
      await api.post(`/orders/${id}/rate`, { rating, review });
      toast("Thanks for rating your meal!");
      load();
    } catch (e) {
      toast(e.response?.data?.message || "Could not submit rating");
    }
  };

  const readyOrders = orders.filter((o) => o.status === "READY");
  const totalSpent = orders.filter((o) => o.status !== "CANCELLED" && o.status !== "REJECTED").reduce((s, o) => s + (o.totalAmount || 0), 0);
  const totalSaved = orders.filter((o) => o.status !== "CANCELLED" && o.status !== "REJECTED").reduce((s, o) => s + (o.discountAmount || 0), 0);

  const filtered = orders.filter((o) => {
    if (filter === "ACTIVE") return ["PENDING", "ACCEPTED", "PREPARING", "READY"].includes(o.status);
    if (filter === "COMPLETED") return o.status === "COMPLETED";
    if (filter === "CLOSED") return ["CANCELLED", "REJECTED"].includes(o.status);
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
        <button className="button button-light" onClick={load}><RefreshCw size={16} /> Refresh</button>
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
          <div><small>Active now</small><b>{orders.filter((o) => ["PENDING", "ACCEPTED", "PREPARING", "READY"].includes(o.status)).length}</b></div>
          <div><small>Total spent</small><b>{money(totalSpent)}</b></div>
          <div><small>Coupon savings</small><b>{money(totalSaved)}</b></div>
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
      ) : filtered.length === 0 ? (
        <div className="empty-panel">
          <ClipboardList size={38} />
          <h2>{orders.length === 0 ? "No orders yet" : "No orders in this filter"}</h2>
          <p>{orders.length === 0 ? "Your next favourite meal is just a few clicks away." : "Try switching order filter above."}</p>
          <Link to="/" className="button button-dark">Explore menu</Link>
        </div>
      ) : (
        <div className="orders-list">
          {filtered.map((o) => (
            <OrderCard
              key={o._id}
              order={o}
              cancel={cancel}
              reorder={reorder}
              onRate={submitRating}
              onReceipt={() => setReceiptOrder(o)}
            />
          ))}
        </div>
      )}

      {receiptOrder && <ReceiptModal order={receiptOrder} onClose={() => setReceiptOrder(null)} />}
    </div>
  );
}

function OrderCard({ order, cancel, reorder, onRate, onReceipt }) {
  const steps = ["PENDING", "ACCEPTED", "PREPARING", "READY", "COMPLETED"];
  const idx = steps.indexOf(order.status);
  const [stars, setStars] = useState(5);
  const [review, setReview] = useState("");
  const [showRateBox, setShowRateBox] = useState(false);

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
          {order.couponCode && <span className="coupon-used-badge">{order.couponCode} (-{money(order.discountAmount)})</span>}
          <span className={`status status-${order.status.toLowerCase()}`}>{order.status}</span>
        </div>
      </div>

      <div className="order-products">
        {order.items.map((i, n) => <span key={n}>{i.name} × {i.quantity}</span>)}
      </div>

      {order.note && <div className="order-note-box">Note: “{order.note}”</div>}

      {order.status !== "REJECTED" && order.status !== "CANCELLED" && (
        <div className="progress-track">
          {steps.map((s, i) => (
            <div key={s} className={`progress-step ${i <= idx ? "done" : ""}`}>
              <span />
              <small>{s}</small>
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
            <button type="button" className="text-button" onClick={() => setShowRateBox(true)}>
              ★ Rate this order
            </button>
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
          <b>{money(order.totalAmount)}</b>
          <small>
            {order.status === "READY"
              ? "Your food is ready. Please collect it at the counter."
              : order.status === "COMPLETED"
              ? "Collected. Enjoy your meal!"
              : order.status === "REJECTED"
              ? "This order was rejected by the canteen."
              : order.status === "CANCELLED"
              ? "This order was cancelled."
              : `Estimated wait: ${Math.max(3, (order.queueAhead || 0) * 3 + 3)} minutes · ${order.queueAhead || 0} orders ahead`}
          </small>
        </div>
        <div className="order-card-actions">
          <button className="mini-button light-btn" onClick={onReceipt}>
            <Receipt size={12} /> Receipt
          </button>
          {order.status === "PENDING" && (
            <button className="text-button danger" onClick={() => cancel(order._id)}>Cancel</button>
          )}
          <button className="mini-button green" onClick={() => reorder(order)}>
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
                <b>{money(item.price * item.quantity)}</b>
              </div>
            ))}
          </div>
          <div className="summary-line"><span>Subtotal</span><b>{money(subtotal)}</b></div>
          {order.discountAmount > 0 && (
            <div className="summary-line discount-line"><span>Coupon ({order.couponCode})</span><b>-{money(order.discountAmount)}</b></div>
          )}
          <div className="summary-total"><span>Amount Payable at Counter</span><b>{money(order.totalAmount)}</b></div>
          <div className="modal-actions">
            <button type="button" className="button button-light modal-add-btn" onClick={() => window.print()}>
              <Printer size={15} /> Print receipt
            </button>
            <button type="button" className="button button-dark modal-add-btn" onClick={onClose}>
              Done
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function AdminPage({ toast }) {
  const [tab, setTab] = useState("orders");
  const [orders, setOrders] = useState([]);
  const [foods, setFoods] = useState([]);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [orderFilter, setOrderFilter] = useState("ALL");
  const [orderSearch, setOrderSearch] = useState("");
  const [form, setForm] = useState({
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
  });

  const load = async () => {
    try {
      const [o, f, s] = await Promise.all([
        api.get("/orders"),
        api.get("/foods?all=true"),
        api.get("/orders/stats/summary"),
      ]);
      setOrders(o.data);
      setFoods(f.data);
      setStats(s.data);
    } catch {
      toast("Could not load admin data. Please sign in again if needed.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    const t = setInterval(load, 10000);
    return () => clearInterval(t);
  }, []);

  const updateStatus = async (id, status) => {
    try {
      await api.patch(`/orders/${id}/status`, { status });
      toast(`Order updated to ${status}`);
      load();
    } catch (e) {
      toast(e.response?.data?.message || "Status update failed");
    }
  };

  const resetForm = () => {
    setEditing(null);
    setForm({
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
    });
  };

  const saveFood = async (e) => {
    e.preventDefault();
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
      if (editing) await api.put(`/foods/${editing}`, payload);
      else await api.post("/foods", payload);
      toast(editing ? "Food item updated" : "Food item added");
      resetForm();
      load();
    } catch (e) {
      toast(e.response?.data?.message || "Could not save food item");
    }
  };

  const editFood = (f) => {
    setEditing(f._id);
    setForm({
      name: f.name,
      category: f.category,
      price: f.price,
      prepTime: String(f.prepTime || 8),
      spiceLevel: f.spiceLevel || "Mild",
      calories: String(f.calories || 250),
      tagsText: (f.tags || []).join(", "),
      description: f.description || "",
      image: f.image || "",
      available: f.available,
    });
    setTab("menu");
  };

  const deleteFood = async (id) => {
    if (!confirm("Delete this food item?")) return;
    try {
      await api.delete(`/foods/${id}`);
      toast("Food item deleted");
      load();
    } catch (e) {
      toast(e.response?.data?.message || "Delete failed");
    }
  };

  const toggleFood = async (f) => {
    try {
      await api.put(`/foods/${f._id}`, { ...f, available: !f.available });
      load();
    } catch {
      toast("Could not update availability");
    }
  };

  const active = orders.filter((o) => ["PENDING", "ACCEPTED", "PREPARING", "READY"].includes(o.status));
  const filteredOrders = orders.filter((o) => {
    const statusOk =
      orderFilter === "ALL" ||
      (orderFilter === "ACTIVE" ? ["PENDING", "ACCEPTED", "PREPARING", "READY"].includes(o.status) : o.status === orderFilter);
    const q = orderSearch.trim().toLowerCase();
    const searchOk =
      !q ||
      o.orderNumber.toLowerCase().includes(q) ||
      (o.user?.name || "").toLowerCase().includes(q) ||
      (o.items || []).some((i) => i.name.toLowerCase().includes(q));
    return statusOk && searchOk;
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
          <button className="button button-light" onClick={load}><RefreshCw size={16} /> Refresh</button>
        </div>

        {loading ? (
          <div className="empty-panel">Loading dashboard...</div>
        ) : tab === "orders" ? (
          <>
            <div className="stats-grid">
              <Stat label="Today's orders" value={stats.todayOrders || 0} icon={<ClipboardList />} />
              <Stat label="Active orders" value={active.length} icon={<Clock3 />} />
              <Stat label="Today's sales" value={money(stats.todaySales)} icon={<ShoppingBag />} />
              <Stat label={stats.ratingCount ? `Rating (${stats.ratingCount})` : "Completed"} value={stats.avgRating ? `${stats.avgRating} ★` : (stats.completed || 0)} icon={<Star />} />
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
                {["ALL", "PENDING", "ACTIVE", "READY", "COMPLETED"].map((st) => (
                  <button key={st} onClick={() => setOrderFilter(st)} className={`category-pill ${orderFilter === st ? "selected" : ""}`}>
                    {st}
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
              {filteredOrders.map((o) => (
                <div className="admin-order" key={o._id}>
                  <div className="admin-order-id">
                    <b>{o.orderNumber}</b>
                    <small>
                      {o.user?.name || "Student"} · {new Date(o.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                    </small>
                    {o.pickupSlot && <small className="slot-tag">Slot: {o.pickupSlot}</small>}
                  </div>
                  <div className="admin-order-items">
                    {o.items.map((i, n) => <span key={n}>{i.name} × {i.quantity}</span>)}
                    {o.note && <em className="admin-order-note">Note: {o.note}</em>}
                    {o.couponCode && <small className="slot-tag">Coupon: {o.couponCode} (-{money(o.discountAmount)})</small>}
                    {o.rating && <small className="slot-tag">Rated {o.rating}★{o.review ? ` — "${o.review}"` : ""}</small>}
                  </div>
                  <b className="admin-order-total">{money(o.totalAmount)}</b>
                  <span className={`status status-${o.status.toLowerCase()}`}>{o.status}</span>
                  <div className="order-actions">
                    {o.status === "PENDING" ? (
                      <>
                        <button className="mini-button green" onClick={() => updateStatus(o._id, "ACCEPTED")}>Accept</button>
                        <button className="mini-button red" onClick={() => updateStatus(o._id, "REJECTED")}>Reject</button>
                      </>
                    ) : o.status === "ACCEPTED" ? (
                      <button className="mini-button dark" onClick={() => updateStatus(o._id, "PREPARING")}>Start preparing</button>
                    ) : o.status === "PREPARING" ? (
                      <button className="mini-button green" onClick={() => updateStatus(o._id, "READY")}>Mark ready</button>
                    ) : o.status === "READY" ? (
                      <button className="mini-button dark" onClick={() => updateStatus(o._id, "COMPLETED")}>Complete</button>
                    ) : (
                      <span className="muted">—</span>
                    )}
                  </div>
                </div>
              ))}
              {filteredOrders.length === 0 && <div className="empty-state">No matching orders found.</div>}
            </div>
          </>
        ) : (
          <div className="menu-admin-layout">
            <form className="food-form" onSubmit={saveFood}>
              <h2>{editing ? "Edit food item" : "Add a food item"}</h2>
              <label>Food name<input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Paneer Roll" /></label>
              <div className="form-two">
                <label>
                  Category
                  <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                    {formCategories.map((c) => <option key={c}>{c}</option>)}
                  </select>
                </label>
                <label>Price (₹)<input type="number" min="1" required value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} /></label>
              </div>
              <div className="form-two">
                <label>Prep time (mins)<input type="number" min="1" value={form.prepTime} onChange={(e) => setForm({ ...form, prepTime: e.target.value })} /></label>
                <label>Calories (kcal)<input type="number" min="0" value={form.calories} onChange={(e) => setForm({ ...form, calories: e.target.value })} /></label>
              </div>
              <div className="form-two">
                <label>
                  Style / Spice
                  <select value={form.spiceLevel} onChange={(e) => setForm({ ...form, spiceLevel: e.target.value })}>
                    {["Mild", "Medium", "Spicy", "Sweet", "Hot", "Chilled"].map((s) => <option key={s}>{s}</option>)}
                  </select>
                </label>
                <label>Tags (comma sep.)<input value={form.tagsText} onChange={(e) => setForm({ ...form, tagsText: e.target.value })} placeholder="Popular, Spicy" /></label>
              </div>
              <label>Description<textarea rows="3" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></label>
              <label>Image URL<input value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} placeholder="https://... or /images/..." /></label>
              <label className="check-label"><input type="checkbox" checked={form.available} onChange={(e) => setForm({ ...form, available: e.target.checked })} /> Available for ordering</label>
              <button className="button button-dark full-button">{editing ? "Save changes" : "Add to menu"} <Plus size={16} /></button>
              {editing && <button type="button" className="button button-light full-button" onClick={resetForm}>Cancel edit</button>}
            </form>

            <div className="food-admin-list">
              <div className="admin-section-head">
                <div><h2>Menu items</h2><p>{foods.length} items in your canteen menu</p></div>
              </div>
              {foods.map((f) => (
                <div className="food-admin-row" key={f._id}>
                  <img src={f.image || imgFallback} onError={(e) => { e.currentTarget.src = imgFallback; }} alt={f.name} />
                  <div>
                    <b>{f.name}</b>
                    <small>{f.category} · {money(f.price)} · ~{f.prepTime || 8} min · {f.spiceLevel || "Mild"}</small>
                    <span className={f.available ? "available-text" : "unavailable-text"}>
                      {f.available ? "Available" : "Unavailable"}
                    </span>
                  </div>
                  <div className="food-admin-actions">
                    <button className="icon-button" title="Edit" onClick={() => editFood(f)}>✎</button>
                    <button className="icon-button" title="Toggle availability" onClick={() => toggleFood(f)}><RefreshCw size={15} /></button>
                    <button className="icon-button danger" title="Delete" onClick={() => deleteFood(f._id)}><Trash2 size={15} /></button>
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

function Stat({ label, value, icon }) {
  return (
    <div className="stat-card">
      <span className="stat-icon">{icon}</span>
      <span>{label}</span>
      <b>{value}</b>
    </div>
  );
}

export default App;
