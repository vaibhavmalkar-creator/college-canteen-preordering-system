import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Clock3, Tag, Sparkles, ArrowRight, Search, X, SlidersHorizontal,
  Flame, Heart, Plus, Minus
} from "lucide-react";
import api from "../api";
import {
  CATEGORIES, CUSTOM_ADDONS, FOOD_CATEGORIES, HERO_TILES,
  IMG_FALLBACK, formatPrice
} from "../data/menuData";

function getCartQty(cart, foodId) {
  const found = cart.find((item) => item._id === foodId);
  return found ? found.quantity : 0;
}

function getCategoryCounts(foods, favorites) {
  const counts = {
    All: foods.length,
    Favorites: foods.filter((f) => favorites.includes(f._id)).length,
  };
  for (const cat of FOOD_CATEGORIES) {
    counts[cat] = foods.filter((f) => f.category === cat).length;
  }
  return counts;
}

function filterAndSortFoods(foods, { category, favorites, search, tagFilter, sortBy }) {
  const query = search.trim().toLowerCase();

  const filtered = foods.filter((food) => {
    let matchesCategory = false;
    if (category === "All") {
      matchesCategory = true;
    } else if (category === "Favorites") {
      matchesCategory = favorites.includes(food._id);
    } else {
      matchesCategory = food.category === category;
    }

    const searchText = `${food.name} ${food.description} ${(food.tags || []).join(" ")} ${food.spiceLevel || ""}`.toLowerCase();
    const matchesSearch = searchText.includes(query);

    let matchesTag = false;
    if (tagFilter === "All") {
      matchesTag = true;
    } else if (tagFilter === "Quick") {
      matchesTag = (food.prepTime || 8) <= 5;
    } else {
      matchesTag = Array.isArray(food.tags) && food.tags.includes(tagFilter);
    }

    return matchesCategory && matchesSearch && matchesTag;
  });

  const sorted = [...filtered];
  if (sortBy === "price-asc") sorted.sort((a, b) => a.price - b.price);
  if (sortBy === "price-desc") sorted.sort((a, b) => b.price - a.price);
  if (sortBy === "prep-asc") sorted.sort((a, b) => (a.prepTime || 8) - (b.prepTime || 8));
  return sorted;
}

export default function MenuPage({ cart, cartCount, cartTotal, favorites, onToggleFavorite, onAdd, onChangeQty }) {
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

  const categoryCounts = getCategoryCounts(foods, favorites);
  const visibleFoods = filterAndSortFoods(foods, { category, favorites, search, tagFilter, sortBy });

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
            {HERO_TILES.map((tile) => (
              <a
                key={tile.name}
                href="#menu"
                className="hero-bento-tile"
                onClick={(e) => {
                  const found = foods.find((f) => f.name === tile.name);
                  if (found) {
                    e.preventDefault();
                    setSelectedFood(found);
                  }
                }}
              >
                <img src={tile.img} onError={(e) => { e.currentTarget.src = IMG_FALLBACK; }} alt={tile.label} />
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
              {search && (
                <button aria-label="Clear search" onClick={() => setSearch("")}><X size={15} /></button>
              )}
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
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`category-pill ${category === cat ? "selected" : ""}`}
            >
              {cat === "Favorites" ? "♥ Favorites" : cat}
              <span className="pill-count">{categoryCounts[cat] ?? 0}</span>
            </button>
          ))}
        </div>

        <div className="tag-filter-row">
          {["All", "Popular", "Quick", "Spicy", "Chef Special", "Value Deal"].map((tag) => (
            <button
              key={tag}
              onClick={() => setTagFilter(tag)}
              className={`tag-chip ${tagFilter === tag ? "active" : ""}`}
            >
              {tag === "Spicy" && <Flame size={12} />}
              {tag === "Quick" && <Clock3 size={12} />}
              {(tag === "Popular" || tag === "Chef Special") && <Sparkles size={12} />}
              <span>{tag === "All" ? "All styles" : tag === "Quick" ? "Under 5 min" : tag}</span>
            </button>
          ))}
        </div>

        <div className="food-grid">
          {loading ? (
            <div className="empty-state">Loading menu...</div>
          ) : (
            visibleFoods.map((food) => (
              <FoodCard
                key={food._id}
                food={food}
                qtyInCart={getCartQty(cart, food._id)}
                isFav={favorites.includes(food._id)}
                onToggleFav={() => onToggleFavorite(food)}
                onOpen={() => setSelectedFood(food)}
                onAdd={() => onAdd(food)}
                onChangeQty={onChangeQty}
              />
            ))
          )}
          {!loading && visibleFoods.length === 0 && (
            <div className="empty-state">
              No dishes match your current filters.{" "}
              <button
                className="text-button"
                onClick={() => { setCategory("All"); setTagFilter("All"); setSearch(""); }}
              >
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
            <span>Subtotal {formatPrice(cartTotal)}</span>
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
          onToggleFav={() => onToggleFavorite(selectedFood)}
          onClose={() => setSelectedFood(null)}
          onAdd={(qty, customNote) => {
            onAdd(selectedFood, qty, customNote);
            setSelectedFood(null);
          }}
        />
      )}
    </div>
  );
}

function FoodCard({ food, qtyInCart, isFav, onToggleFav, onOpen, onAdd, onChangeQty }) {
  return (
    <article className={`food-card ${!food.available ? "unavailable" : ""}`}>
      <div className="food-image" onClick={onOpen} role="button" tabIndex={0} onKeyDown={(e) => e.key === "Enter" && onOpen()}>
        <img src={food.image || IMG_FALLBACK} onError={(e) => { e.currentTarget.src = IMG_FALLBACK; }} alt={food.name} loading="lazy" />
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
        {food.spiceLevel && (
          <span className={`spice-badge spice-${food.spiceLevel.toLowerCase()}`}>{food.spiceLevel}</span>
        )}
        {!food.available && <span className="sold-out">Unavailable</span>}
      </div>

      <div className="food-info">
        <div className="food-title-row">
          <h3 onClick={onOpen}>
            <span className="veg-mark" title="Vegetarian"><span /></span>
            {food.name}
          </h3>
          <b>{formatPrice(food.price)}</b>
        </div>
        <p>{food.description}</p>
        <div className="food-tags">
          {Array.isArray(food.tags) && food.tags.slice(0, 2).map((tag) => <span key={tag}>{tag}</span>)}
          {food.calories ? <span className="cal-chip">{food.calories} kcal</span> : null}
        </div>

        {qtyInCart > 0 ? (
          <div className="card-stepper">
            <button type="button" onClick={() => onChangeQty(food._id, -1)} aria-label="Decrease quantity"><Minus size={14} /></button>
            <span>{qtyInCart} in cart</span>
            <button type="button" onClick={() => onChangeQty(food._id, 1)} aria-label="Increase quantity"><Plus size={14} /></button>
          </div>
        ) : (
          <button className="add-button" disabled={!food.available} onClick={onAdd}>
            <Plus size={16} /> Add to cart
          </button>
        )}
      </div>
    </article>
  );
}

function DishModal({ food, isFav, onToggleFav, onClose, onAdd }) {
  const [qty, setQty] = useState(1);
  const [addons, setAddons] = useState([]);

  function toggleAddon(label) {
    if (addons.includes(label)) {
      setAddons(addons.filter((x) => x !== label));
    } else {
      setAddons([...addons, label]);
    }
  }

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

          <div className="modal-title-row">
            <h2>{food.name}</h2>
            <b>{formatPrice(food.price)}</b>
          </div>
          <p>{food.description}</p>

          {Array.isArray(food.tags) && food.tags.length > 0 && (
            <div className="food-tags">{food.tags.map((tag) => <span key={tag}>{tag}</span>)}</div>
          )}

          <div className="addon-section">
            <span className="eyebrow">CUSTOMIZE YOUR ORDER (OPTIONAL)</span>
            <div className="addon-chips">
              {CUSTOM_ADDONS.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  className={`tag-chip ${addons.includes(opt) ? "active" : ""}`}
                  onClick={() => toggleAddon(opt)}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>

          <div className="modal-actions">
            <div className="qty-control modal-qty">
              <button type="button" onClick={() => setQty(Math.max(1, qty - 1))}><Minus size={14} /></button>
              <b>{qty}</b>
              <button type="button" onClick={() => setQty(Math.min(20, qty + 1))}><Plus size={14} /></button>
            </div>
            <button
              className="button button-dark modal-add-btn"
              disabled={!food.available}
              onClick={() => onAdd(qty, addons.join(", "))}
            >
              {food.available ? `Add ${qty} · ${formatPrice(food.price * qty)}` : "Currently unavailable"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
