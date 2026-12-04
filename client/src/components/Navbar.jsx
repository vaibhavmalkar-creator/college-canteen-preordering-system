import React, { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { ShoppingBag, LogOut, ArrowRight, Menu, X, Utensils, ClipboardList, User } from "lucide-react";

export function BrandLogo({ size = 40 }) {
  return (
    <img
      src="/favicon.svg"
      alt="CampusBite logo"
      width={size}
      height={size}
      className="brand-svg"
    />
  );
}

export function Navbar({ user, cartCount, onLogout }) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const location = useLocation();
  const isAdmin = user && user.role === "ADMIN";

  // Close the mobile menu whenever the user navigates to another page.
  useEffect(() => {
    setDrawerOpen(false);
  }, [location.pathname]);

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
              {user && (
                <Link className={location.pathname === "/orders" ? "active" : ""} to="/orders">My orders</Link>
              )}
            </>
          )}
          {isAdmin && (
            <Link className="active" to="/admin">Admin dashboard</Link>
          )}
        </nav>

        <div className="top-actions">
          {!isAdmin && (
            <Link to="/cart" className="cart-button">
              <ShoppingBag size={18} />
              <span>Cart</span>
              {cartCount > 0 && <b>{cartCount}</b>}
            </Link>
          )}

          {user ? (
            <div className="user-chip">
              <span className="avatar">{user.name ? user.name[0].toUpperCase() : "U"}</span>
              <span className="user-name">{user.name ? user.name.split(" ")[0] : "User"}</span>
              <button className="icon-button" title="Log out" onClick={onLogout}>
                <LogOut size={17} />
              </button>
            </div>
          ) : (
            <Link className="button button-dark button-small desktop-login" to="/login">
              Log in <ArrowRight size={15} />
            </Link>
          )}

          <button
            className="icon-button mobile-menu-toggle"
            aria-label="Toggle navigation menu"
            onClick={() => setDrawerOpen(!drawerOpen)}
          >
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
              {user && (
                <Link className={location.pathname === "/orders" ? "active" : ""} to="/orders">My Orders</Link>
              )}
            </>
          )}
          {isAdmin && <Link className="active" to="/admin">Admin Dashboard</Link>}

          {!user ? (
            <div className="mobile-drawer-auth">
              <Link className="button button-dark full-button" to="/login">Log in</Link>
              <Link className="button button-light full-button" to="/register">Create account</Link>
            </div>
          ) : (
            <button className="button button-light full-button" onClick={onLogout}>
              <LogOut size={15} /> Log out ({user.name})
            </button>
          )}
        </div>
      )}
    </>
  );
}

export function MobileBottomNav({ user, cartCount }) {
  const location = useLocation();
  if (user && user.role === "ADMIN") return null;

  const accountTarget = user ? "/orders" : "/login";
  const accountLabel = user && user.name ? user.name.split(" ")[0] : "Log in";
  const isAuthPage = location.pathname === "/login" || location.pathname === "/register";

  return (
    <nav className="mobile-bottom-nav" aria-label="Mobile navigation">
      <Link to="/" className={location.pathname === "/" ? "active" : ""}>
        <Utensils size={18} />
        <span>Menu</span>
      </Link>
      <Link to="/cart" className={location.pathname === "/cart" ? "active" : ""}>
        <span className="bottom-nav-icon">
          <ShoppingBag size={18} />
          {cartCount > 0 && <b>{cartCount}</b>}
        </span>
        <span>Cart</span>
      </Link>
      <Link to={accountTarget} className={location.pathname === "/orders" ? "active" : ""}>
        <ClipboardList size={18} />
        <span>Orders</span>
      </Link>
      <Link to={accountTarget} className={isAuthPage ? "active" : ""}>
        <User size={18} />
        <span>{accountLabel}</span>
      </Link>
    </nav>
  );
}
