import React, { useEffect, useState } from "react";
import { Routes, Route, Navigate, useNavigate } from "react-router-dom";
import { CheckCircle2 } from "lucide-react";
import api from "./api";
import { Navbar, MobileBottomNav } from "./components/Navbar";
import MenuPage from "./pages/MenuPage";
import AuthPage from "./pages/AuthPage";
import CartPage from "./pages/CartPage";
import OrdersPage from "./pages/OrdersPage";
import AdminPage from "./pages/AdminPage";

function loadSavedJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function ProtectedRoute({ user, children }) {
  if (!user) return <Navigate to="/login" />;
  return <>{children}</>;
}

export default function App() {
  const [user, setUser] = useState(() => loadSavedJson("canteen_user", null));
  const [cart, setCart] = useState(() => loadSavedJson("canteen_cart", []));
  const [favorites, setFavorites] = useState(() => loadSavedJson("canteen_favorites", []));
  const [draftNote, setDraftNote] = useState(() => localStorage.getItem("canteen_draft_note") || "");
  const [toast, setToast] = useState("");
  const navigate = useNavigate();

  // Save cart, favorites, and draft note to localStorage whenever they change.
  useEffect(() => localStorage.setItem("canteen_cart", JSON.stringify(cart)), [cart]);
  useEffect(() => localStorage.setItem("canteen_favorites", JSON.stringify(favorites)), [favorites]);
  useEffect(() => localStorage.setItem("canteen_draft_note", draftNote), [draftNote]);

  // Auto-hide toast notifications after 2.6 seconds.
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(""), 2600);
    return () => clearTimeout(timer);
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
    setUser(null);
    setCart([]);
    setDraftNote("");
    navigate("/");
  }

  function addToCart(food, qty = 1, customText = "") {
    setCart((oldCart) => {
      const existing = oldCart.find((item) => item._id === food._id);
      if (existing) {
        return oldCart.map((item) =>
          item._id === food._id ? { ...item, quantity: item.quantity + qty } : item
        );
      }
      return [...oldCart, { ...food, quantity: qty }];
    });

    if (customText.trim()) {
      setDraftNote((prev) => {
        const prefix = prev ? `${prev}; ` : "";
        return `${prefix}${food.name}: ${customText.trim()}`.slice(0, 300);
      });
    }
    setToast(`${food.name} added to cart`);
  }

  function changeCartQty(id, delta) {
    setCart((oldCart) =>
      oldCart
        .map((item) => (item._id === id ? { ...item, quantity: item.quantity + delta } : item))
        .filter((item) => item.quantity > 0)
    );
  }

  function removeFromCart(id) {
    setCart((oldCart) => oldCart.filter((item) => item._id !== id));
    setToast("Item removed from cart");
  }

  function clearCart() {
    setCart([]);
    setDraftNote("");
  }

  function toggleFavorite(food) {
    setFavorites((oldFavs) => {
      const exists = oldFavs.includes(food._id);
      if (exists) {
        setToast(`Removed ${food.name} from favorites`);
        return oldFavs.filter((id) => id !== food._id);
      }
      setToast(`Saved ${food.name} to favorites`);
      return [...oldFavs, food._id];
    });
  }

  async function reorderItems(order) {
    try {
      const response = await api.get("/foods");
      const liveFoods = response.data;
      const foodMap = new Map(liveFoods.map((f) => [String(f._id), f]));

      let addedCount = 0;
      let skippedCount = 0;

      setCart((oldCart) => {
        const updatedCart = [...oldCart];
        for (const orderItem of order.items || []) {
          const liveFood = foodMap.get(String(orderItem.foodId));
          if (!liveFood || !liveFood.available) {
            skippedCount += 1;
            continue;
          }
          addedCount += 1;
          const index = updatedCart.findIndex((x) => String(x._id) === String(liveFood._id));
          if (index >= 0) {
            updatedCart[index] = {
              ...updatedCart[index],
              quantity: updatedCart[index].quantity + orderItem.quantity,
            };
          } else {
            updatedCart.push({ ...liveFood, quantity: orderItem.quantity });
          }
        }
        return updatedCart;
      });

      if (addedCount > 0) {
        const msg = skippedCount
          ? `Added ${addedCount} items (${skippedCount} unavailable)`
          : "Order items added to cart";
        setToast(msg);
        navigate("/cart");
      } else {
        setToast("Items from this order are currently unavailable");
      }
    } catch {
      setToast("Could not check item availability right now");
    }
  }

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartTotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <div className="app-shell">
      <Navbar user={user} cartCount={cartCount} onLogout={handleLogout} />

      <main className="main-content">
        <Routes>
          <Route
            path="/"
            element={
              <MenuPage
                cart={cart}
                cartCount={cartCount}
                cartTotal={cartTotal}
                favorites={favorites}
                onToggleFavorite={toggleFavorite}
                onAdd={addToCart}
                onChangeQty={changeCartQty}
              />
            }
          />
          <Route
            path="/login"
            element={user ? <Navigate to={user.role === "ADMIN" ? "/admin" : "/"} /> : <AuthPage onLogin={handleLogin} />}
          />
          <Route
            path="/register"
            element={user ? <Navigate to="/" /> : <AuthPage onLogin={handleLogin} register />}
          />
          <Route
            path="/cart"
            element={
              <ProtectedRoute user={user}>
                <CartPage
                  cart={cart}
                  onChangeQty={changeCartQty}
                  onRemove={removeFromCart}
                  onClear={clearCart}
                  draftNote={draftNote}
                  setDraftNote={setDraftNote}
                  onToast={setToast}
                />
              </ProtectedRoute>
            }
          />
          <Route
            path="/orders"
            element={
              <ProtectedRoute user={user}>
                <OrdersPage onToast={setToast} onReorder={reorderItems} />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin"
            element={user && user.role === "ADMIN" ? <AdminPage onToast={setToast} /> : <Navigate to="/login" />}
          />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </main>

      <footer className="footer">
        <span>© 2026 CampusBite</span>
        <span>Use code <b>CAMPUS10</b> or <b>BREAK20</b> at checkout ♥</span>
        <span>Fresh food. Less waiting.</span>
      </footer>

      <MobileBottomNav user={user} cartCount={cartCount} />

      {toast && (
        <div className="toast">
          <CheckCircle2 size={18} />
          {toast}
        </div>
      )}
    </div>
  );
}
