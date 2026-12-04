import fs from "fs";
import path from "path";
import crypto from "crypto";
import { fileURLToPath } from "url";
import mongoose from "mongoose";

const currentDir = path.dirname(fileURLToPath(import.meta.url));
const dataFolder = path.resolve(currentDir, "../../data");
const dbFilePath = path.join(dataFolder, "db.json");

let localMode = false;

export function isLocalMode() {
  return localMode;
}

function ensureDbFile() {
  if (!fs.existsSync(dataFolder)) {
    fs.mkdirSync(dataFolder, { recursive: true });
  }
  if (!fs.existsSync(dbFilePath)) {
    fs.writeFileSync(dbFilePath, JSON.stringify({ users: [], foods: [], orders: [] }, null, 2));
  }
}

function readDatabase() {
  ensureDbFile();
  try {
    const parsed = JSON.parse(fs.readFileSync(dbFilePath, "utf8"));
    return {
      users: Array.isArray(parsed.users) ? parsed.users : [],
      foods: Array.isArray(parsed.foods) ? parsed.foods : [],
      orders: Array.isArray(parsed.orders) ? parsed.orders : [],
    };
  } catch {
    return { users: [], foods: [], orders: [] };
  }
}

function writeDatabase(data) {
  ensureDbFile();
  fs.writeFileSync(dbFilePath, JSON.stringify(data, null, 2));
}

function matchesFilter(record, filter = {}) {
  for (const key of Object.keys(filter)) {
    const expected = filter[key];
    const actual = record[key];

    if (expected && typeof expected === "object" && !Array.isArray(expected) && !(expected instanceof Date)) {
      if ("$in" in expected && !expected.$in.map(String).includes(String(actual))) return false;
      if ("$gte" in expected && new Date(actual).getTime() < new Date(expected.$gte).getTime()) return false;
    } else if (String(actual) !== String(expected)) {
      return false;
    }
  }
  return true;
}

/**
 * Connect to MongoDB, or automatically use local JSON storage (server/data/db.json) when offline.
 */
export async function connectDB() {
  if (process.env.USE_LOCAL_DB === "true") {
    localMode = true;
    ensureDbFile();
    console.log(`Using local JSON database: ${dbFilePath}`);
    return;
  }

  const mongoUri = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/college_canteen";
  try {
    await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 2000 });
    localMode = false;
  } catch (err) {
    if (process.env.USE_LOCAL_DB === "false") throw err;
    localMode = true;
    ensureDbFile();
    console.warn(`MongoDB unavailable (${err.message}); using local JSON database: ${dbFilePath}`);
  }
}

export async function disconnectDB() {
  if (!localMode && mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}

/**
 * Create a simple model with unified CRUD methods for both MongoDB and local JSON storage.
 */
export function createModel(mongooseModel, collectionName, prepareRecord) {
  return {
    async find(filter = {}) {
      if (!localMode) return mongooseModel.find(filter).lean();
      return readDatabase()[collectionName].filter((item) => matchesFilter(item, filter));
    },

    async findOne(filter = {}) {
      if (!localMode) return mongooseModel.findOne(filter).lean();
      return readDatabase()[collectionName].find((item) => matchesFilter(item, filter)) || null;
    },

    async findById(id) {
      if (!localMode) return mongooseModel.findById(id).lean();
      return this.findOne({ _id: id });
    },

    async create(payload) {
      if (!localMode) {
        const doc = await mongooseModel.create(payload);
        return doc.toObject();
      }
      const db = readDatabase();
      const now = new Date().toISOString();
      const record = prepareRecord(
        { ...payload, _id: crypto.randomBytes(12).toString("hex"), createdAt: now, updatedAt: now },
        db[collectionName]
      );
      db[collectionName].push(record);
      writeDatabase(db);
      return record;
    },

    async insertMany(items) {
      if (!localMode) {
        const docs = await mongooseModel.insertMany(items);
        return docs.map((doc) => doc.toObject());
      }
      const db = readDatabase();
      const created = [];
      for (const item of items) {
        const now = new Date().toISOString();
        const record = prepareRecord(
          { ...item, _id: crypto.randomBytes(12).toString("hex"), createdAt: now, updatedAt: now },
          db[collectionName]
        );
        db[collectionName].push(record);
        created.push(record);
      }
      writeDatabase(db);
      return created;
    },

    async findByIdAndUpdate(id, updates) {
      if (!localMode) {
        return mongooseModel.findByIdAndUpdate(id, updates, { new: true, runValidators: true }).lean();
      }
      const db = readDatabase();
      const index = db[collectionName].findIndex((item) => String(item._id) === String(id));
      if (index === -1) return null;

      const cleanUpdates = { ...updates };
      delete cleanUpdates._id;
      delete cleanUpdates.createdAt;

      const updated = prepareRecord(
        { ...db[collectionName][index], ...cleanUpdates, _id: db[collectionName][index]._id, updatedAt: new Date().toISOString() },
        db[collectionName],
        db[collectionName][index]._id
      );
      db[collectionName][index] = updated;
      writeDatabase(db);
      return updated;
    },

    async findByIdAndDelete(id) {
      if (!localMode) return mongooseModel.findByIdAndDelete(id).lean();
      const db = readDatabase();
      const index = db[collectionName].findIndex((item) => String(item._id) === String(id));
      if (index === -1) return null;

      const removed = db[collectionName][index];
      db[collectionName].splice(index, 1);
      writeDatabase(db);
      return removed;
    },

    async countDocuments(filter = {}) {
      if (!localMode) return mongooseModel.countDocuments(filter);
      return readDatabase()[collectionName].filter((item) => matchesFilter(item, filter)).length;
    },
  };
}
