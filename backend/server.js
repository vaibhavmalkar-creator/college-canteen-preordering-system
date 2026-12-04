import crypto from "crypto";
import path from "path";
import { fileURLToPath } from "url";
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import mysql from "mysql2/promise";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

dotenv.config();

// ============================================================================
// 1. MYSQL DATABASE CONNECTION & QUERY HELPERS
// ============================================================================
let pool = null;

const TABLE_COLUMNS = {
  users: { _id: "id", name: "name", email: "email", password: "password", role: "role", createdAt: "created_at", updatedAt: "updated_at" },
  foods: { _id: "id", name: "name", category: "category", price: "price", description: "description", image: "image", available: "available", prepTime: "prep_time", tags: "tags", isVeg: "is_veg", spiceLevel: "spice_level", calories: "calories", createdAt: "created_at", updatedAt: "updated_at" },
  orders: { _id: "id", orderNumber: "order_number", user: "user_id", items: "items", subtotalAmount: "subtotal_amount", discountAmount: "discount_amount", couponCode: "coupon_code", totalAmount: "total_amount", note: "note", pickupSlot: "pickup_slot", status: "status", rating: "rating", review: "review", createdAt: "created_at", updatedAt: "updated_at" },
};

const BOOLEAN_FIELDS = new Set(["available", "isVeg"]);
const NUMBER_FIELDS = new Set(["price", "prepTime", "calories", "subtotalAmount", "discountAmount", "totalAmount", "rating"]);
const JSON_FIELDS = new Set(["tags", "items"]);
const DATE_FIELDS = new Set(["createdAt", "updatedAt"]);

function toMysqlDateTime(value) {
  const date = value ? new Date(value) : new Date();
  return date.toISOString().slice(0, 19).replace("T", " ");
}

function toSqlValue(jsKey, value) {
  if (value === undefined || value === null) return value;
  if (BOOLEAN_FIELDS.has(jsKey)) return value ? 1 : 0;
  if (JSON_FIELDS.has(jsKey)) return JSON.stringify(value);
  if (DATE_FIELDS.has(jsKey)) return toMysqlDateTime(value);
  return value;
}

function rowToJs(tableName, row) {
  if (!row) return null;
  const result = {};
  for (const [jsKey, sqlCol] of Object.entries(TABLE_COLUMNS[tableName])) {
    let val = row[sqlCol];
    if (val === undefined) continue;
    if (BOOLEAN_FIELDS.has(jsKey)) val = Boolean(val);
    else if (NUMBER_FIELDS.has(jsKey)) val = val === null ? null : Number(val);
    else if (JSON_FIELDS.has(jsKey)) {
      try { val = typeof val === "string" ? JSON.parse(val || "[]") : val || []; } catch { val = []; }
    } else if (DATE_FIELDS.has(jsKey) && val instanceof Date) val = val.toISOString();
    result[jsKey] = val;
  }
  return result;
}

function buildWhereClause(tableName, filter = {}) {
  const colMap = TABLE_COLUMNS[tableName];
  const conditions = [];
  const params = [];

  for (const key of Object.keys(filter)) {
    const sqlCol = colMap[key];
    if (!sqlCol) continue;
    const expected = filter[key];

    if (expected && typeof expected === "object" && !Array.isArray(expected) && !(expected instanceof Date)) {
      if ("$in" in expected) {
        if (!Array.isArray(expected.$in) || expected.$in.length === 0) return { clause: "WHERE 1 = 0", params: [] };
        conditions.push(`\`${sqlCol}\` IN (${expected.$in.map(() => "?").join(", ")})`);
        for (const item of expected.$in) params.push(item);
      }
      if ("$gte" in expected) {
        conditions.push(`\`${sqlCol}\` >= ?`);
        params.push(toMysqlDateTime(expected.$gte));
      }
    } else {
      conditions.push(`\`${sqlCol}\` = ?`);
      params.push(toSqlValue(key, expected));
    }
  }

  return { clause: conditions.length ? `WHERE ${conditions.join(" AND ")}` : "", params };
}

async function ensureMysqlTables(conn) {
  await conn.query(`
    CREATE TABLE IF NOT EXISTS users (
      id VARCHAR(24) PRIMARY KEY,
      name VARCHAR(150) NOT NULL,
      email VARCHAR(190) NOT NULL UNIQUE,
      password VARCHAR(255) NOT NULL,
      role ENUM('STUDENT', 'ADMIN') NOT NULL DEFAULT 'STUDENT',
      created_at DATETIME NOT NULL,
      updated_at DATETIME NOT NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);
  await conn.query(`
    CREATE TABLE IF NOT EXISTS foods (
      id VARCHAR(24) PRIMARY KEY,
      name VARCHAR(150) NOT NULL,
      category VARCHAR(50) NOT NULL,
      price DECIMAL(10, 2) NOT NULL,
      description TEXT,
      image VARCHAR(500),
      available TINYINT(1) NOT NULL DEFAULT 1,
      prep_time INT NOT NULL DEFAULT 8,
      tags TEXT,
      is_veg TINYINT(1) NOT NULL DEFAULT 1,
      spice_level VARCHAR(50) DEFAULT 'Mild',
      calories INT NOT NULL DEFAULT 250,
      created_at DATETIME NOT NULL,
      updated_at DATETIME NOT NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);
  await conn.query(`
    CREATE TABLE IF NOT EXISTS orders (
      id VARCHAR(24) PRIMARY KEY,
      order_number VARCHAR(30) NOT NULL UNIQUE,
      user_id VARCHAR(24) NOT NULL,
      items LONGTEXT NOT NULL,
      subtotal_amount DECIMAL(10, 2) DEFAULT NULL,
      discount_amount DECIMAL(10, 2) NOT NULL DEFAULT 0,
      coupon_code VARCHAR(50) DEFAULT '',
      total_amount DECIMAL(10, 2) NOT NULL,
      note TEXT,
      pickup_slot VARCHAR(80) DEFAULT 'ASAP (10–15 mins)',
      status VARCHAR(30) NOT NULL DEFAULT 'PENDING',
      rating INT DEFAULT NULL,
      review TEXT,
      created_at DATETIME NOT NULL,
      updated_at DATETIME NOT NULL,
      CONSTRAINT fk_orders_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);
}

export async function connectDB() {
  const host = process.env.MYSQL_HOST || "127.0.0.1";
  const port = Number(process.env.MYSQL_PORT || 3306);
  const user = process.env.MYSQL_USER || "root";
  const password = process.env.MYSQL_PASSWORD || "";
  const database = process.env.MYSQL_DATABASE || "college_canteen";
  const ssl = process.env.MYSQL_SSL === "true" ? { minVersion: "TLSv1.2", rejectUnauthorized: true } : undefined;

  try {
    const adminConn = await mysql.createConnection({ host, port, user, password, ssl, connectTimeout: 10000 });
    await adminConn.query(`CREATE DATABASE IF NOT EXISTS \`${database}\``);
    await adminConn.end();
  } catch (err) {
    if (!/access denied|permission|privilege/i.test(err.message)) throw err;
  }

  pool = mysql.createPool({ host, port, user, password, database, ssl, waitForConnections: true, connectionLimit: 10, connectTimeout: 10000 });
  await ensureMysqlTables(pool);
  console.log(`Connected to MySQL database "${database}" on ${host}:${port}`);
}

export async function disconnectDB() {
  if (pool) {
    await pool.end();
    pool = null;
  }
}

function createTableModel(tableName, prepareRecord) {
  const colMap = TABLE_COLUMNS[tableName];
  return {
    async find(filter = {}) {
      const { clause, params } = buildWhereClause(tableName, filter);
      const [rows] = await pool.query(`SELECT * FROM \`${tableName}\` ${clause}`, params);
      return rows.map((r) => rowToJs(tableName, r));
    },
    async findOne(filter = {}) {
      const { clause, params } = buildWhereClause(tableName, filter);
      const [rows] = await pool.query(`SELECT * FROM \`${tableName}\` ${clause} LIMIT 1`, params);
      return rows.length > 0 ? rowToJs(tableName, rows[0]) : null;
    },
    async findById(id) {
      return this.findOne({ _id: id });
    },
    async create(payload) {
      const now = new Date().toISOString();
      const id = crypto.randomBytes(12).toString("hex");
      const existing = await this.find();
      const record = prepareRecord({ ...payload, _id: id, createdAt: now, updatedAt: now }, existing);
      const cols = [];
      const placeholders = [];
      const values = [];
      for (const [jsKey, sqlCol] of Object.entries(colMap)) {
        if (record[jsKey] === undefined) continue;
        cols.push(`\`${sqlCol}\``);
        placeholders.push("?");
        values.push(toSqlValue(jsKey, record[jsKey]));
      }
      await pool.query(`INSERT INTO \`${tableName}\` (${cols.join(", ")}) VALUES (${placeholders.join(", ")})`, values);
      return record;
    },
    async findByIdAndUpdate(id, updates) {
      const current = await this.findById(id);
      if (!current) return null;
      const clean = { ...updates };
      delete clean._id;
      delete clean.createdAt;
      delete clean.updatedAt;
      const existing = await this.find();
      const updated = prepareRecord({ ...current, ...clean, _id: current._id, updatedAt: new Date().toISOString() }, existing, current._id);
      const sets = [];
      const values = [];
      for (const [jsKey, sqlCol] of Object.entries(colMap)) {
        if (jsKey === "_id" || jsKey === "createdAt" || updated[jsKey] === undefined) continue;
        sets.push(`\`${sqlCol}\` = ?`);
        values.push(toSqlValue(jsKey, updated[jsKey]));
      }
      values.push(String(id));
      await pool.query(`UPDATE \`${tableName}\` SET ${sets.join(", ")} WHERE id = ?`, values);
      return updated;
    },
    async findByIdAndDelete(id) {
      const existing = await this.findById(id);
      if (!existing) return null;
      await pool.query(`DELETE FROM \`${tableName}\` WHERE id = ?`, [String(id)]);
      return existing;
    },
    async countDocuments(filter = {}) {
      const { clause, params } = buildWhereClause(tableName, filter);
      const [rows] = await pool.query(`SELECT COUNT(*) AS total FROM \`${tableName}\` ${clause}`, params);
      return Number(rows[0]?.total || 0);
    },
  };
}

// ============================================================================
// 2. DATA VALIDATORS & MODELS
// ============================================================================
const ALLOWED_CATEGORIES = ["Snacks", "Meals", "Drinks", "Desserts", "Combos"];
const ALLOWED_STATUSES = ["PENDING", "ACCEPTED", "PREPARING", "READY", "COMPLETED", "REJECTED", "CANCELLED"];

export const User = createTableModel("users", (data, existingUsers, ignoreId = null) => {
  const name = String(data.name || "").trim();
  const email = String(data.email || "").trim().toLowerCase();
  const password = String(data.password || "");
  const role = data.role || "STUDENT";
  if (!name || !email || !password) throw new Error("Name, email, and password are required");
  if (role !== "STUDENT" && role !== "ADMIN") throw new Error("Invalid user role");
  if (existingUsers.find((u) => u.email === email && String(u._id) !== String(ignoreId))) {
    throw new Error("An account with this email already exists");
  }
  return { ...data, name, email, password, role };
});

export const Food = createTableModel("foods", (data) => {
  const name = String(data.name || "").trim();
  const category = String(data.category || "");
  const price = Number(data.price);
  const prepTime = Number(data.prepTime ?? 8);
  const calories = Number(data.calories ?? 250);
  if (!name) throw new Error("Food name is required");
  if (!ALLOWED_CATEGORIES.includes(category)) throw new Error("Invalid food category");
  if (Number.isNaN(price) || price < 1) throw new Error("Price must be at least 1");
  return {
    ...data,
    name,
    category,
    price,
    description: String(data.description || ""),
    image: String(data.image || ""),
    available: data.available !== undefined ? Boolean(data.available) : true,
    prepTime: Number.isNaN(prepTime) || prepTime < 1 ? 8 : prepTime,
    tags: Array.isArray(data.tags) ? data.tags : [],
    isVeg: data.isVeg !== undefined ? Boolean(data.isVeg) : true,
    spiceLevel: String(data.spiceLevel || "Mild"),
    calories: Number.isNaN(calories) || calories < 0 ? 0 : calories,
  };
});

export const Order = createTableModel("orders", (data) => {
  const status = data.status || "PENDING";
  if (!data.orderNumber || !data.user) throw new Error("Order number and user are required");
  if (!ALLOWED_STATUSES.includes(status)) throw new Error("Invalid order status");
  return {
    ...data,
    discountAmount: Number(data.discountAmount || 0),
    couponCode: String(data.couponCode || ""),
    totalAmount: Number(data.totalAmount),
    note: String(data.note || ""),
    pickupSlot: String(data.pickupSlot || "ASAP (10–15 mins)"),
    status,
    review: String(data.review || ""),
  };
});

// ============================================================================
// 3. SEED DATA (26 MENU ITEMS + DEFAULT ADMIN)
// ============================================================================
const SEED_FOODS = [
  { name: "Classic Vada Pav", category: "Snacks", price: 20, description: "Mumbai's favourite spiced potato vada in a soft pav with green & dry garlic chutneys and fried chili.", image: "/images/vada-pav.jpg", prepTime: 4, tags: ["Popular", "Spicy"], spiceLevel: "Spicy", calories: 290 },
  { name: "Samosa (2 pcs)", category: "Snacks", price: 25, description: "Golden crispy pastry filled with spiced potato and peas, served with tamarind chutney.", image: "https://images.unsplash.com/photo-1601050690597-df0568f70950?w=700&q=80", prepTime: 4, tags: ["Popular", "Crispy"], spiceLevel: "Medium", calories: 320 },
  { name: "Veg Cheese Sandwich", category: "Snacks", price: 55, description: "Grilled triple-layer sandwich stuffed with fresh veggies, melted cheese, and mint mayo.", image: "https://images.unsplash.com/photo-1528735602780-2552fd46c7af?w=700&q=80", prepTime: 6, tags: ["Cheesy"], spiceLevel: "Mild", calories: 380 },
  { name: "Paneer Kathi Roll", category: "Snacks", price: 85, description: "Char-grilled spiced paneer cubes, crunchy onions, and mint sauce wrapped in flaky paratha.", image: "https://images.unsplash.com/photo-1626700051175-6818013e1d4f?w=700&q=80", prepTime: 8, tags: ["Popular", "Filling"], spiceLevel: "Medium", calories: 440 },
  { name: "Masala Maggi Bowl", category: "Snacks", price: 45, description: "Steaming hot hostel-style masala noodles tossed with sweet corn, peas, and butter.", image: "https://images.unsplash.com/photo-1612929633738-8fe44f7ec841?w=700&q=80", prepTime: 6, tags: ["Student Fav", "Quick"], spiceLevel: "Medium", calories: 340 },
  { name: "Cheese Garlic Toast", category: "Snacks", price: 60, description: "Toasted herb-garlic bread topped with bubbling melted mozzarella and chili flakes (3 pcs).", image: "/images/cheese-garlic-toast.jpg", prepTime: 5, tags: ["Crispy", "Cheesy"], spiceLevel: "Mild", calories: 360 },
  { name: "Crispy Peri-Peri Fries", category: "Snacks", price: 55, description: "Golden thick-cut fries tossed in tangy peri-peri spice mix with ketchup and creamy mayo dip.", image: "/images/french-fries.jpg", prepTime: 5, tags: ["Popular", "Spicy"], spiceLevel: "Spicy", calories: 390 },
  { name: "Veg Manchurian Dry", category: "Snacks", price: 75, description: "Crispy vegetable dumplings tossed in wok-seared garlic, soy, and spring onion glaze.", image: "/images/veg-manchurian.jpg", prepTime: 8, tags: ["Spicy", "Crispy"], spiceLevel: "Spicy", calories: 350 },
  { name: "Masala Dosa", category: "Meals", price: 65, description: "Crispy golden rice crepe stuffed with spiced potato masala, coconut chutney, and hot sambar.", image: "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?w=700&q=80", prepTime: 9, tags: ["Popular", "South Indian"], spiceLevel: "Medium", calories: 420 },
  { name: "Veg Fried Rice", category: "Meals", price: 80, description: "Wok-tossed fragrant rice with crunchy vegetables, spring onions, and mild soy-garlic spices.", image: "https://images.unsplash.com/photo-1603133872878-684f208fb84b?w=700&q=80", prepTime: 10, tags: ["Filling"], spiceLevel: "Mild", calories: 480 },
  { name: "Pav Bhaji (2 Pav)", category: "Meals", price: 75, description: "Rich spiced vegetable mash topped with coriander and butter, served with two toasted pavs and onions.", image: "/images/pav-bhaji.jpg", prepTime: 8, tags: ["Popular", "Buttery"], spiceLevel: "Medium", calories: 510 },
  { name: "Chole Bhature", category: "Meals", price: 90, description: "Punjabi spiced chickpea curry paired with two fluffy golden bhature, pickled chili, and onion rings.", image: "/images/chole-bhature.jpg", prepTime: 10, tags: ["Popular", "Spicy"], spiceLevel: "Spicy", calories: 620 },
  { name: "Idli Sambar (3 pcs)", category: "Meals", price: 45, description: "Soft steamed rice cakes served with lentil vegetable sambar and fresh coconut chutney.", image: "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=700&q=80", prepTime: 5, tags: ["Light", "Quick"], spiceLevel: "Mild", calories: 270 },
  { name: "Schezwan Hakka Noodles", category: "Meals", price: 85, description: "Fiery Indo-Chinese stir-fried noodles with bell peppers, cabbage, and house Schezwan sauce.", image: "https://images.unsplash.com/photo-1585032226651-759b368d7246?w=700&q=80", prepTime: 10, tags: ["Spicy", "Filling"], spiceLevel: "Spicy", calories: 490 },
  { name: "Veg Biryani with Raita", category: "Meals", price: 110, description: "Aromatic basmati rice slow-cooked with saffron, veggies, cashews, and crispy onions with cool raita.", image: "/images/veg-biryani.jpg", prepTime: 10, tags: ["Popular", "Chef Special"], spiceLevel: "Medium", calories: 540 },
  { name: "Paneer Butter Masala & Naan", category: "Meals", price: 125, description: "Velvety tomato-cashew paneer gravy finished with cream, served with warm butter naan.", image: "/images/paneer-naan.jpg", prepTime: 12, tags: ["Chef Special", "Filling"], spiceLevel: "Mild", calories: 610 },
  { name: "Cold Coffee", category: "Drinks", price: 45, description: "Chilled thick blended coffee topped with chocolate drizzle for your break.", image: "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=700&q=80", prepTime: 3, tags: ["Popular", "Chilled"], spiceLevel: "Chilled", calories: 190 },
  { name: "Masala Tea", category: "Drinks", price: 10, description: "Freshly brewed Indian kadak chai infused with ginger, cardamom, and aromatic spices.", image: "https://images.unsplash.com/photo-1571934811356-5cc061b6821f?w=700&q=80", prepTime: 2, tags: ["Quick", "Hot"], spiceLevel: "Hot", calories: 90 },
  { name: "Mango Lassi", category: "Drinks", price: 50, description: "Thick creamy Alphonso mango yogurt lassi topped with crushed pistachios.", image: "/images/mango-lassi.jpg", prepTime: 3, tags: ["Popular", "Chilled"], spiceLevel: "Chilled", calories: 230 },
  { name: "Fresh Lime Soda", category: "Drinks", price: 30, description: "Zesty sparkling lime cooler with your choice of sweet & salted masala twist.", image: "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?w=700&q=80", prepTime: 2, tags: ["Quick", "Refreshing"], spiceLevel: "Chilled", calories: 85 },
  { name: "Oreo Thick Shake", category: "Drinks", price: 70, description: "Rich cookies-and-cream milkshake topped with whipped cream, chocolate syrup, and Oreo cookie.", image: "/images/oreo-shake.jpg", prepTime: 4, tags: ["Popular", "Sweet"], spiceLevel: "Chilled", calories: 380 },
  { name: "Chocolate Brownie", category: "Desserts", price: 40, description: "Rich dark chocolate fudge brownie, crisp on top and soft in the centre.", image: "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=700&q=80", prepTime: 2, tags: ["Popular", "Sweet"], spiceLevel: "Sweet", calories: 310 },
  { name: "Gulab Jamun (2 pcs)", category: "Desserts", price: 35, description: "Warm melt-in-mouth khoya dumplings soaked in fragrant saffron-cardamom sugar syrup.", image: "https://images.unsplash.com/photo-1666190092159-3171cf0fbb12?w=700&q=80", prepTime: 2, tags: ["Warm", "Sweet"], spiceLevel: "Sweet", calories: 280 },
  { name: "Brownie Fudge Sundae", category: "Desserts", price: 75, description: "Warm chocolate brownie layered with vanilla ice cream scoop and rich hot fudge drizzle.", image: "/images/chocolate-sundae.jpg", prepTime: 4, tags: ["Sweet", "Chef Special"], spiceLevel: "Sweet", calories: 430 },
  { name: "Vada Pav & Chai Combo", category: "Combos", price: 28, description: "One Classic Vada Pav with chutneys paired alongside a steaming glass of Masala Cutting Chai.", image: "/images/vada-pav-chai-combo.jpg", prepTime: 4, tags: ["Value Deal", "Popular"], spiceLevel: "Medium", calories: 380 },
  { name: "Dosa & Cold Coffee Combo", category: "Combos", price: 99, description: "Crispy Masala Dosa meal paired with a chilled glass of Cold Coffee.", image: "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?w=700&q=80", prepTime: 9, tags: ["Value Deal"], spiceLevel: "Medium", calories: 610 },
];

export async function seedDatabase() {
  const adminEmail = "admin@canteen.com";
  const existingAdmin = await User.findOne({ email: adminEmail });
  if (!existingAdmin) {
    await User.create({
      name: "Canteen Admin",
      email: adminEmail,
      password: await bcrypt.hash("Admin@123", 10),
      role: "ADMIN",
    });
  }

  const existingFoods = await Food.find({});
  const existingByName = new Map(existingFoods.map((f) => [f.name, f]));
  let added = 0;

  for (const item of SEED_FOODS) {
    if (!existingByName.has(item.name)) {
      await Food.create({ ...item, isVeg: true, available: true });
      added += 1;
    }
  }
  console.log(`Seed complete (${added} added, ${SEED_FOODS.length} total). Admin: admin@canteen.com / Admin@123`);
}

// ============================================================================
// 4. AUTHENTICATION MIDDLEWARE
// ============================================================================
function getJwtSecret() {
  return process.env.JWT_SECRET || "development_secret_change_me";
}

function createToken(userId) {
  return jwt.sign({ id: userId }, getJwtSecret(), { expiresIn: "7d" });
}

async function protect(req, res, next) {
  try {
    const authHeader = req.headers.authorization || "";
    if (!authHeader.startsWith("Bearer ")) return res.status(401).json({ message: "Please log in" });

    const decoded = jwt.verify(authHeader.slice(7), getJwtSecret());
    const user = await User.findById(decoded.id);
    if (!user) return res.status(401).json({ message: "Account not found" });

    const safeUser = { ...user };
    delete safeUser.password;
    req.user = safeUser;
    next();
  } catch {
    return res.status(401).json({ message: "Invalid or expired session" });
  }
}

function adminOnly(req, res, next) {
  if (!req.user || req.user.role !== "ADMIN") {
    return res.status(403).json({ message: "Admin access required" });
  }
  next();
}

// ============================================================================
// 5. EXPRESS APP & API ROUTES
// ============================================================================
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const frontendDir = path.resolve(__dirname, "../frontend");

const app = express();
app.use(
  cors({
    origin(origin, callback) {
      const configured = process.env.CLIENT_ORIGIN;
      if (!origin || origin === "null" || origin.startsWith("http://localhost") || origin.startsWith("http://127.0.0.1") || !configured || configured === "*" || origin === configured) {
        return callback(null, true);
      }
      return callback(null, false);
    },
  })
);
app.use(express.json({ limit: "1mb" }));
app.use(express.static(frontendDir));

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", service: "CampusBite API", db: "mysql" });
});

// --- Auth Routes ---
app.post("/api/auth/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !name.trim() || !email || !password || password.length < 6) {
      return res.status(400).json({ message: "Name, valid email and password (6+ characters) are required" });
    }
    const cleanEmail = email.trim().toLowerCase();
    if (await User.findOne({ email: cleanEmail })) {
      return res.status(409).json({ message: "An account with this email already exists" });
    }
    const user = await User.create({
      name: name.trim(),
      email: cleanEmail,
      password: await bcrypt.hash(password, 10),
      role: "STUDENT",
    });
    res.status(201).json({ token: createToken(user._id), user: { id: user._id, name: user.name, email: user.email, role: user.role } });
  } catch {
    res.status(500).json({ message: "Registration failed" });
  }
});

app.post("/api/auth/login", async (req, res) => {
  try {
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");
    const user = await User.findOne({ email });
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ message: "Incorrect email or password" });
    }
    const selectedRole = req.body.role;
    if (selectedRole && user.role !== selectedRole) {
      const label = selectedRole === "ADMIN" ? "Admin" : "Student";
      return res.status(403).json({ message: `This account cannot log in under ${label} Login. Please switch login option.` });
    }
    res.json({ token: createToken(user._id), user: { id: user._id, name: user.name, email: user.email, role: user.role } });
  } catch {
    res.status(500).json({ message: "Login failed" });
  }
});

// --- Food Menu Routes ---
app.get("/api/foods", async (req, res) => {
  const filter = req.query.all === "true" ? {} : { available: true };
  const foods = await Food.find(filter);
  foods.sort((a, b) => a.category.localeCompare(b.category) || a.name.localeCompare(b.name));
  res.json(foods);
});

app.post("/api/foods", protect, adminOnly, async (req, res) => {
  try { res.status(201).json(await Food.create(req.body)); }
  catch (err) { res.status(400).json({ message: err.message || "Invalid food item" }); }
});

app.put("/api/foods/:id", protect, adminOnly, async (req, res) => {
  try {
    const food = await Food.findByIdAndUpdate(req.params.id, req.body);
    if (!food) return res.status(404).json({ message: "Food item not found" });
    res.json(food);
  } catch (err) {
    res.status(400).json({ message: err.message || "Update failed" });
  }
});

app.delete("/api/foods/:id", protect, adminOnly, async (req, res) => {
  const food = await Food.findByIdAndDelete(req.params.id);
  if (!food) return res.status(404).json({ message: "Food item not found" });
  res.json({ message: "Food item deleted" });
});

// --- Order, Coupon & Rating Routes ---
const COUPON_LIST = [
  { code: "CAMPUS10", label: "10% off (up to ₹50)", minSubtotal: 0, type: "percent", value: 10, maxDiscount: 50 },
  { code: "BREAK20", label: "₹20 off orders ₹100+", minSubtotal: 100, type: "flat", value: 20, maxDiscount: 20 },
  { code: "COMBO15", label: "15% off orders ₹150+ (up to ₹60)", minSubtotal: 150, type: "percent", value: 15, maxDiscount: 60 },
];

function calculateCouponDiscount(rawCode, subtotal) {
  const code = String(rawCode || "").trim().toUpperCase();
  if (!code) return { couponCode: "", discountAmount: 0 };
  const rule = COUPON_LIST.find((c) => c.code === code);
  if (!rule) throw new Error("Invalid coupon code");
  if (subtotal < rule.minSubtotal) throw new Error(`${rule.code} requires a minimum order of ₹${rule.minSubtotal}`);
  const discount = rule.type === "percent" ? Math.min(rule.maxDiscount, Math.round((subtotal * rule.value) / 100)) : rule.value;
  return { couponCode: code, discountAmount: Math.min(subtotal - 1, discount) };
}

app.get("/api/orders/coupons", (_req, res) => res.json(COUPON_LIST));

app.get("/api/orders/queue-info", async (_req, res) => {
  const activeOrders = await Order.countDocuments({ status: { $in: ["PENDING", "ACCEPTED", "PREPARING"] } });
  res.json({ activeOrders, estimatedWaitMinutes: Math.max(5, activeOrders * 3 + 5) });
});

app.post("/api/orders", protect, async (req, res) => {
  try {
    const requested = req.body.items;
    if (!Array.isArray(requested) || requested.length === 0) return res.status(400).json({ message: "Your cart is empty" });

    const orderItems = [];
    let subtotalAmount = 0;
    for (const entry of requested) {
      const quantity = Number(entry.quantity);
      if (!Number.isInteger(quantity) || quantity < 1 || quantity > 30) return res.status(400).json({ message: "Invalid item quantity" });
      const food = await Food.findById(entry.foodId);
      if (!food || !food.available) return res.status(400).json({ message: `${food ? food.name : "A selected item"} is unavailable` });
      orderItems.push({ foodId: food._id, name: food.name, price: food.price, quantity });
      subtotalAmount += food.price * quantity;
    }

    let coupon;
    try { coupon = calculateCouponDiscount(req.body.couponCode, subtotalAmount); }
    catch (err) { return res.status(400).json({ message: err.message }); }

    const order = await Order.create({
      orderNumber: `C${Date.now().toString().slice(-6)}`,
      user: req.user._id,
      items: orderItems,
      subtotalAmount,
      discountAmount: coupon.discountAmount,
      couponCode: coupon.couponCode,
      totalAmount: Math.max(1, subtotalAmount - coupon.discountAmount),
      note: String(req.body.note || "").slice(0, 300),
      pickupSlot: String(req.body.pickupSlot || "ASAP (10–15 mins)").slice(0, 60),
    });
    res.status(201).json({ order });
  } catch {
    res.status(500).json({ message: "Could not place order" });
  }
});

app.get("/api/orders/mine", protect, async (req, res) => {
  const myOrders = await Order.find({ user: req.user._id });
  myOrders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  const active = await Order.find({ status: { $in: ["PENDING", "ACCEPTED", "PREPARING", "READY"] } });
  active.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));

  res.json(myOrders.map((o) => {
    const pos = active.findIndex((x) => String(x._id) === String(o._id));
    return { ...o, queueAhead: pos > 0 ? pos : 0 };
  }));
});

app.patch("/api/orders/:id/cancel", protect, async (req, res) => {
  const order = await Order.findOne({ _id: req.params.id, user: req.user._id });
  if (!order) return res.status(404).json({ message: "Order not found" });
  if (order.status !== "PENDING") return res.status(400).json({ message: "Only pending orders can be cancelled" });
  res.json(await Order.findByIdAndUpdate(order._id, { status: "CANCELLED" }));
});

app.post("/api/orders/:id/rate", protect, async (req, res) => {
  const order = await Order.findOne({ _id: req.params.id, user: req.user._id });
  if (!order) return res.status(404).json({ message: "Order not found" });
  if (order.status !== "COMPLETED") return res.status(400).json({ message: "You can rate orders after they are completed" });
  const rating = Number(req.body.rating);
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) return res.status(400).json({ message: "Rating must be between 1 and 5" });
  res.json(await Order.findByIdAndUpdate(order._id, { rating, review: String(req.body.review || "").trim().slice(0, 300) }));
});

app.get("/api/orders", protect, adminOnly, async (_req, res) => {
  const orders = await Order.find();
  orders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  const users = await User.find();
  const userMap = new Map(users.map((u) => [String(u._id), { _id: u._id, name: u.name, email: u.email }]));
  res.json(orders.slice(0, 100).map((o) => ({ ...o, user: userMap.get(String(o.user)) || null })));
});

app.patch("/api/orders/:id/status", protect, adminOnly, async (req, res) => {
  const nextStatusMap = { PENDING: ["ACCEPTED", "REJECTED"], ACCEPTED: ["PREPARING"], PREPARING: ["READY"], READY: ["COMPLETED"] };
  const order = await Order.findById(req.params.id);
  if (!order) return res.status(404).json({ message: "Order not found" });
  if (!(nextStatusMap[order.status] || []).includes(req.body.status)) return res.status(400).json({ message: "Invalid order status transition" });
  res.json(await Order.findByIdAndUpdate(order._id, { status: req.body.status }));
});

app.get("/api/orders/stats/summary", protect, adminOnly, async (_req, res) => {
  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);
  const allOrders = await Order.find();
  const todayOrders = allOrders.filter((o) => new Date(o.createdAt) >= startOfDay);

  let pendingOrders = 0;
  let completed = 0;
  let todaySales = 0;
  const itemCounts = new Map();

  for (const order of todayOrders) {
    if (order.status === "PENDING") pendingOrders += 1;
    if (order.status === "COMPLETED") { completed += 1; todaySales += order.totalAmount || 0; }
    if (order.status !== "REJECTED" && order.status !== "CANCELLED") {
      for (const item of order.items || []) itemCounts.set(item.name, (itemCounts.get(item.name) || 0) + (item.quantity || 0));
    }
  }

  const rated = allOrders.filter((o) => typeof o.rating === "number" && o.rating >= 1);
  const avgRating = rated.length ? Number((rated.reduce((s, o) => s + o.rating, 0) / rated.length).toFixed(1)) : null;
  const topItems = [...itemCounts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 4).map(([name, quantity]) => ({ name, quantity }));

  res.json({ todayOrders: todayOrders.length, pendingOrders, completed, todaySales, avgRating, ratingCount: rated.length, topItems });
});

const CLEAN_PAGE_ROUTES = {
  "/login": "login.html",
  "/register": "register.html",
  "/cart": "cart.html",
  "/orders": "orders.html",
  "/admin": "admin.html",
};

app.get("*", (req, res, next) => {
  if (req.path.startsWith("/api")) return next();
  const pageFile = CLEAN_PAGE_ROUTES[req.path] || "index.html";
  res.sendFile(path.join(frontendDir, pageFile));
});

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ message: "Internal server error" });
});

// ============================================================================
// 6. START SERVER OR RUN SEED
// ============================================================================
const port = process.env.PORT || 5000;
if (process.env.NO_AUTOSTART !== "true") {
  connectDB()
    .then(async () => {
      if (process.argv.includes("--seed")) {
        await seedDatabase();
        await disconnectDB();
        process.exit(0);
      }
      if ((await Food.countDocuments()) === 0) await seedDatabase();
      app.listen(port, () => console.log(`CampusBite API running on http://localhost:${port}`));
    })
    .catch((err) => {
      console.error("MySQL connection failed:", err.message);
      console.error("Make sure XAMPP MySQL is started on port 3306.");
      process.exit(1);
    });
}
