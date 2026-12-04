export function formatPrice(amount) {
  return `₹${Number(amount || 0).toFixed(0)}`;
}

export const IMG_FALLBACK = "/images/food-fallback.svg";

export const CATEGORIES = ["All", "Favorites", "Snacks", "Meals", "Drinks", "Desserts", "Combos"];
export const FOOD_CATEGORIES = ["Snacks", "Meals", "Drinks", "Desserts", "Combos"];

export const PICKUP_SLOTS = [
  "ASAP (10–15 mins)",
  "Morning Break (10:45 AM)",
  "Lunch Break (12:45 PM)",
  "Afternoon Break (3:15 PM)",
  "Evening (4:45 PM)",
];

export const CUSTOM_ADDONS = [
  "Extra green chutney",
  "Less spicy",
  "No onions",
  "Extra butter/cheese",
  "Pack takeaway",
];

export const HERO_TILES = [
  { name: "Vada Pav & Chai Combo", label: "Vada Pav & Chai", price: "₹28", img: "/images/vada-pav-chai-combo.jpg" },
  { name: "Veg Biryani with Raita", label: "Veg Biryani", price: "₹110", img: "/images/veg-biryani.jpg" },
  { name: "Cheese Garlic Toast", label: "Garlic Toast", price: "₹60", img: "/images/cheese-garlic-toast.jpg" },
  { name: "Oreo Thick Shake", label: "Oreo Shake", price: "₹70", img: "/images/oreo-shake.jpg" },
];
