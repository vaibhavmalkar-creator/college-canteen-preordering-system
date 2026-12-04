import bcrypt from "bcryptjs";
import dotenv from "dotenv";
import { connectDB, disconnectDB } from "./src/db/database.js";
import User from "./src/models/User.js";
import Food from "./src/models/Food.js";

dotenv.config();
await connectDB();

const email = "admin@canteen.com";
let admin = await User.findOne({ email });
if (!admin) {
  admin = await User.create({
    name: "Canteen Admin",
    email,
    password: await bcrypt.hash("Admin@123", 10),
    role: "ADMIN",
  });
}

const samples = [
  {
    name: "Classic Vada Pav",
    category: "Snacks",
    price: 20,
    description: "Mumbai's favourite spiced potato vada in a soft pav with green & dry garlic chutneys and fried chili.",
    image: "/images/vada-pav.jpg",
    prepTime: 4,
    tags: ["Popular", "Spicy"],
    spiceLevel: "Spicy",
    calories: 290,
  },
  {
    name: "Samosa (2 pcs)",
    category: "Snacks",
    price: 25,
    description: "Golden crispy pastry filled with spiced potato and peas, served with tamarind chutney.",
    image: "https://images.unsplash.com/photo-1601050690597-df0568f70950?w=700&q=80",
    prepTime: 4,
    tags: ["Popular", "Crispy"],
    spiceLevel: "Medium",
    calories: 320,
  },
  {
    name: "Veg Cheese Sandwich",
    category: "Snacks",
    price: 55,
    description: "Grilled triple-layer sandwich stuffed with fresh veggies, melted cheese, and mint mayo.",
    image: "https://images.unsplash.com/photo-1528735602780-2552fd46c7af?w=700&q=80",
    prepTime: 6,
    tags: ["Cheesy"],
    spiceLevel: "Mild",
    calories: 380,
  },
  {
    name: "Paneer Kathi Roll",
    category: "Snacks",
    price: 85,
    description: "Char-grilled spiced paneer cubes, crunchy onions, and mint sauce wrapped in flaky paratha.",
    image: "https://images.unsplash.com/photo-1626700051175-6818013e1d4f?w=700&q=80",
    prepTime: 8,
    tags: ["Popular", "Filling"],
    spiceLevel: "Medium",
    calories: 440,
  },
  {
    name: "Masala Maggi Bowl",
    category: "Snacks",
    price: 45,
    description: "Steaming hot hostel-style masala noodles tossed with sweet corn, peas, and butter.",
    image: "https://images.unsplash.com/photo-1612929633738-8fe44f7ec841?w=700&q=80",
    prepTime: 6,
    tags: ["Student Fav", "Quick"],
    spiceLevel: "Medium",
    calories: 340,
  },
  {
    name: "Cheese Garlic Toast",
    category: "Snacks",
    price: 60,
    description: "Toasted herb-garlic bread topped with bubbling melted mozzarella and chili flakes (3 pcs).",
    image: "/images/cheese-garlic-toast.jpg",
    prepTime: 5,
    tags: ["Crispy", "Cheesy"],
    spiceLevel: "Mild",
    calories: 360,
  },
  {
    name: "Crispy Peri-Peri Fries",
    category: "Snacks",
    price: 55,
    description: "Golden thick-cut fries tossed in tangy peri-peri spice mix with ketchup and creamy mayo dip.",
    image: "/images/french-fries.jpg",
    prepTime: 5,
    tags: ["Popular", "Spicy"],
    spiceLevel: "Spicy",
    calories: 390,
  },
  {
    name: "Veg Manchurian Dry",
    category: "Snacks",
    price: 75,
    description: "Crispy vegetable dumplings tossed in wok-seared garlic, soy, and spring onion glaze.",
    image: "/images/veg-manchurian.jpg",
    prepTime: 8,
    tags: ["Spicy", "Crispy"],
    spiceLevel: "Spicy",
    calories: 350,
  },
  {
    name: "Masala Dosa",
    category: "Meals",
    price: 65,
    description: "Crispy golden rice crepe stuffed with spiced potato masala, coconut chutney, and hot sambar.",
    image: "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?w=700&q=80",
    prepTime: 9,
    tags: ["Popular", "South Indian"],
    spiceLevel: "Medium",
    calories: 420,
  },
  {
    name: "Veg Fried Rice",
    category: "Meals",
    price: 80,
    description: "Wok-tossed fragrant rice with crunchy vegetables, spring onions, and mild soy-garlic spices.",
    image: "https://images.unsplash.com/photo-1603133872878-684f208fb84b?w=700&q=80",
    prepTime: 10,
    tags: ["Filling"],
    spiceLevel: "Mild",
    calories: 480,
  },
  {
    name: "Pav Bhaji (2 Pav)",
    category: "Meals",
    price: 75,
    description: "Rich spiced vegetable mash topped with coriander and butter, served with two toasted pavs and onions.",
    image: "/images/pav-bhaji.jpg",
    prepTime: 8,
    tags: ["Popular", "Buttery"],
    spiceLevel: "Medium",
    calories: 510,
  },
  {
    name: "Chole Bhature",
    category: "Meals",
    price: 90,
    description: "Punjabi spiced chickpea curry paired with two fluffy golden bhature, pickled chili, and onion rings.",
    image: "/images/chole-bhature.jpg",
    prepTime: 10,
    tags: ["Popular", "Spicy"],
    spiceLevel: "Spicy",
    calories: 620,
  },
  {
    name: "Idli Sambar (3 pcs)",
    category: "Meals",
    price: 45,
    description: "Soft steamed rice cakes served with lentil vegetable sambar and fresh coconut chutney.",
    image: "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=700&q=80",
    prepTime: 5,
    tags: ["Light", "Quick"],
    spiceLevel: "Mild",
    calories: 270,
  },
  {
    name: "Schezwan Hakka Noodles",
    category: "Meals",
    price: 85,
    description: "Fiery Indo-Chinese stir-fried noodles with bell peppers, cabbage, and house Schezwan sauce.",
    image: "https://images.unsplash.com/photo-1585032226651-759b368d7246?w=700&q=80",
    prepTime: 10,
    tags: ["Spicy", "Filling"],
    spiceLevel: "Spicy",
    calories: 490,
  },
  {
    name: "Veg Biryani with Raita",
    category: "Meals",
    price: 110,
    description: "Aromatic basmati rice slow-cooked with saffron, veggies, cashews, and crispy onions with cool raita.",
    image: "/images/veg-biryani.jpg",
    prepTime: 10,
    tags: ["Popular", "Chef Special"],
    spiceLevel: "Medium",
    calories: 540,
  },
  {
    name: "Paneer Butter Masala & Naan",
    category: "Meals",
    price: 125,
    description: "Velvety tomato-cashew paneer gravy finished with cream, served with warm butter naan.",
    image: "/images/paneer-naan.jpg",
    prepTime: 12,
    tags: ["Chef Special", "Filling"],
    spiceLevel: "Mild",
    calories: 610,
  },
  {
    name: "Cold Coffee",
    category: "Drinks",
    price: 45,
    description: "Chilled thick blended coffee topped with chocolate drizzle for your break.",
    image: "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=700&q=80",
    prepTime: 3,
    tags: ["Popular", "Chilled"],
    spiceLevel: "Chilled",
    calories: 190,
  },
  {
    name: "Masala Tea",
    category: "Drinks",
    price: 10,
    description: "Freshly brewed Indian kadak chai infused with ginger, cardamom, and aromatic spices.",
    image: "https://images.unsplash.com/photo-1571934811356-5cc061b6821f?w=700&q=80",
    prepTime: 2,
    tags: ["Quick", "Hot"],
    spiceLevel: "Hot",
    calories: 90,
  },
  {
    name: "Mango Lassi",
    category: "Drinks",
    price: 50,
    description: "Thick creamy Alphonso mango yogurt lassi topped with crushed pistachios.",
    image: "/images/mango-lassi.jpg",
    prepTime: 3,
    tags: ["Popular", "Chilled"],
    spiceLevel: "Chilled",
    calories: 230,
  },
  {
    name: "Fresh Lime Soda",
    category: "Drinks",
    price: 30,
    description: "Zesty sparkling lime cooler with your choice of sweet & salted masala twist.",
    image: "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?w=700&q=80",
    prepTime: 2,
    tags: ["Quick", "Refreshing"],
    spiceLevel: "Chilled",
    calories: 85,
  },
  {
    name: "Oreo Thick Shake",
    category: "Drinks",
    price: 70,
    description: "Rich cookies-and-cream milkshake topped with whipped cream, chocolate syrup, and Oreo cookie.",
    image: "/images/oreo-shake.jpg",
    prepTime: 4,
    tags: ["Popular", "Sweet"],
    spiceLevel: "Chilled",
    calories: 380,
  },
  {
    name: "Chocolate Brownie",
    category: "Desserts",
    price: 40,
    description: "Rich dark chocolate fudge brownie, crisp on top and soft in the centre.",
    image: "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=700&q=80",
    prepTime: 2,
    tags: ["Popular", "Sweet"],
    spiceLevel: "Sweet",
    calories: 310,
  },
  {
    name: "Gulab Jamun (2 pcs)",
    category: "Desserts",
    price: 35,
    description: "Warm melt-in-mouth khoya dumplings soaked in fragrant saffron-cardamom sugar syrup.",
    image: "https://images.unsplash.com/photo-1666190092159-3171cf0fbb12?w=700&q=80",
    prepTime: 2,
    tags: ["Warm", "Sweet"],
    spiceLevel: "Sweet",
    calories: 280,
  },
  {
    name: "Brownie Fudge Sundae",
    category: "Desserts",
    price: 75,
    description: "Warm chocolate brownie layered with vanilla ice cream scoop and rich hot fudge drizzle.",
    image: "/images/chocolate-sundae.jpg",
    prepTime: 4,
    tags: ["Sweet", "Chef Special"],
    spiceLevel: "Sweet",
    calories: 430,
  },
  {
    name: "Vada Pav & Chai Combo",
    category: "Combos",
    price: 28,
    description: "One Classic Vada Pav with chutneys paired alongside a steaming glass of Masala Cutting Chai.",
    image: "/images/vada-pav-chai-combo.jpg",
    prepTime: 4,
    tags: ["Value Deal", "Popular"],
    spiceLevel: "Medium",
    calories: 380,
  },
  {
    name: "Dosa & Cold Coffee Combo",
    category: "Combos",
    price: 99,
    description: "Crispy Masala Dosa meal paired with a chilled glass of Cold Coffee.",
    image: "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?w=700&q=80",
    prepTime: 9,
    tags: ["Value Deal"],
    spiceLevel: "Medium",
    calories: 610,
  },
];

const existing = await Food.find({});
const existingByName = new Map(existing.map((f) => [f.name, f]));

let inserted = 0;
let updated = 0;
for (const item of samples) {
  const found = existingByName.get(item.name);
  if (!found) {
    await Food.create({ ...item, isVeg: true, available: true });
    inserted += 1;
  } else {
    const needsSync =
      found.image !== item.image ||
      found.description !== item.description ||
      found.spiceLevel !== item.spiceLevel ||
      found.calories !== item.calories ||
      found.prepTime === undefined;
    if (needsSync) {
      await Food.findByIdAndUpdate(found._id, {
        image: item.image,
        description: item.description,
        prepTime: item.prepTime,
        tags: item.tags,
        spiceLevel: item.spiceLevel,
        calories: item.calories,
        isVeg: true,
      });
      updated += 1;
    }
  }
}

console.log(`Seed complete (${inserted} added, ${updated} updated, ${samples.length} total). Admin: admin@canteen.com / Admin@123`);
await disconnectDB();
