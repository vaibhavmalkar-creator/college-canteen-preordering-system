import fs from "fs";
import path from "path";
import crypto from "crypto";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.resolve(__dirname, "../../data");
const DB_FILE = path.join(DATA_DIR, "db.json");

function ensureStore() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(DB_FILE)) {
    fs.writeFileSync(DB_FILE, JSON.stringify({ users: [], foods: [], orders: [] }, null, 2));
  }
}

function readStore() {
  ensureStore();
  try {
    const parsed = JSON.parse(fs.readFileSync(DB_FILE, "utf8"));
    return {
      users: Array.isArray(parsed.users) ? parsed.users : [],
      foods: Array.isArray(parsed.foods) ? parsed.foods : [],
      orders: Array.isArray(parsed.orders) ? parsed.orders : [],
    };
  } catch {
    return { users: [], foods: [], orders: [] };
  }
}

function writeStore(data) {
  ensureStore();
  const serialized = JSON.stringify(data, null, 2);
  const tmpFile = `${DB_FILE}.${process.pid}.tmp`;
  fs.writeFileSync(tmpFile, serialized);
  try {
    fs.renameSync(tmpFile, DB_FILE);
  } catch {
    fs.writeFileSync(DB_FILE, serialized);
    if (fs.existsSync(tmpFile)) fs.unlinkSync(tmpFile);
  }
}

function newId() {
  return crypto.randomBytes(12).toString("hex");
}

function matchesFilter(doc, filter = {}) {
  for (const [key, cond] of Object.entries(filter)) {
    const val = doc[key];
    if (cond && typeof cond === "object" && !Array.isArray(cond) && !(cond instanceof Date)) {
      if ("$in" in cond && !cond.$in.map(String).includes(String(val))) return false;
      if ("$gte" in cond) {
        const docTime = new Date(val).getTime();
        const minTime = new Date(cond.$gte).getTime();
        if (Number.isNaN(docTime) || docTime < minTime) return false;
      }
    } else if (String(val) !== String(cond)) {
      return false;
    }
  }
  return true;
}

function compareValues(a, b) {
  if (a === b) return 0;
  if (a == null) return -1;
  if (b == null) return 1;
  if (typeof a === "number" && typeof b === "number") return a - b;
  const isoDate = /^\d{4}-\d{2}-\d{2}T/;
  if (typeof a === "string" && typeof b === "string" && isoDate.test(a) && isoDate.test(b)) {
    return new Date(a).getTime() - new Date(b).getTime();
  }
  return String(a).localeCompare(String(b));
}

function applySelect(doc, selectSpec) {
  if (!selectSpec) return { ...doc };
  const tokens = selectSpec.trim().split(/\s+/).filter(Boolean);
  const excludes = tokens.filter((t) => t.startsWith("-")).map((t) => t.slice(1));
  const includes = tokens.filter((t) => !t.startsWith("-"));
  if (excludes.length) {
    const copy = { ...doc };
    for (const key of excludes) delete copy[key];
    return copy;
  }
  const copy = { _id: doc._id };
  for (const key of includes) {
    if (key in doc) copy[key] = doc[key];
  }
  return copy;
}

function normalizeDoc(raw, schemaSpec, isNew = true) {
  const doc = { ...raw };
  const now = new Date().toISOString();
  if (isNew) {
    doc._id = doc._id ? String(doc._id) : newId();
    doc.createdAt = doc.createdAt || now;
  }
  doc.updatedAt = now;

  for (const [field, rules] of Object.entries(schemaSpec.fields)) {
    let val = doc[field];
    if (val === undefined && "default" in rules) {
      val = typeof rules.default === "function" ? rules.default() : rules.default;
    }
    if (rules.type === String && val !== undefined && val !== null) {
      val = String(val);
      if (rules.trim) val = val.trim();
      if (rules.lowercase) val = val.toLowerCase();
    } else if (rules.type === Number && val !== undefined && val !== null && val !== "") {
      val = Number(val);
      if (Number.isNaN(val)) throw new Error(`${field} must be a valid number`);
    } else if (rules.type === Boolean && val !== undefined) {
      val = Boolean(val);
    } else if (rules.type === Array && val !== undefined) {
      val = Array.isArray(val) ? val : [];
    }
    if (rules.required && (val === undefined || val === null || val === "")) {
      throw new Error(`${field} is required`);
    }
    if (rules.enum && val !== undefined && !rules.enum.includes(val)) {
      throw new Error(`${field} must be one of: ${rules.enum.join(", ")}`);
    }
    if (rules.min !== undefined && typeof val === "number" && val < rules.min) {
      throw new Error(`${field} must be at least ${rules.min}`);
    }
    if (val !== undefined) doc[field] = val;
  }
  return doc;
}

function wrapDoc(collectionName, raw, selectSpec = null) {
  const plain = applySelect(raw, selectSpec);
  Object.defineProperty(plain, "toObject", {
    enumerable: false,
    value: () => structuredClone(applySelect(raw, selectSpec)),
  });
  Object.defineProperty(plain, "save", {
    enumerable: false,
    value: async () => {
      const store = readStore();
      const list = store[collectionName] || [];
      const idx = list.findIndex((item) => String(item._id) === String(plain._id));
      if (idx === -1) throw new Error("Document not found");
      const updated = { ...list[idx], ...plain, _id: list[idx]._id, updatedAt: new Date().toISOString() };
      list[idx] = updated;
      store[collectionName] = list;
      writeStore(store);
      return wrapDoc(collectionName, updated, selectSpec);
    },
  });
  return plain;
}

/** Create a Mongoose-compatible local JSON collection model. */
export function createLocalModel(collectionName, schemaSpec) {
  const buildQuery = (executor) => {
    const state = { sortSpec: null, selectSpec: null, limitCount: null, populates: [] };
    const query = {
      sort(spec) {
        state.sortSpec = spec;
        return query;
      },
      select(spec) {
        state.selectSpec = spec;
        return query;
      },
      limit(count) {
        state.limitCount = count;
        return query;
      },
      populate(field, selectFields = "") {
        state.populates.push({ field, selectFields });
        return query;
      },
      async exec() {
        return executor(state);
      },
      then(resolve, reject) {
        return query.exec().then(resolve, reject);
      },
    };
    return query;
  };

  const applyPopulates = (doc, populates, store) => {
    if (!populates.length) return doc;
    const copy = { ...doc };
    for (const { field, selectFields } of populates) {
      const targetCollection = schemaSpec.refs?.[field];
      if (!targetCollection) continue;
      const target = (store[targetCollection] || []).find((x) => String(x._id) === String(copy[field]));
      copy[field] = target ? applySelect(target, selectFields) : null;
    }
    return copy;
  };

  const ensureUnique = (list, doc, ignoreId = null) => {
    for (const field of schemaSpec.unique || []) {
      const conflict = list.find(
        (item) => String(item._id) !== String(ignoreId) && String(item[field]) === String(doc[field])
      );
      if (conflict) throw new Error(`Duplicate value for ${field}`);
    }
  };

  return {
    find(filter = {}) {
      return buildQuery((state) => {
        const store = readStore();
        let results = (store[collectionName] || []).filter((doc) => matchesFilter(doc, filter));
        if (state.sortSpec) {
          const entries = Object.entries(state.sortSpec);
          results = [...results].sort((a, b) => {
            for (const [k, dir] of entries) {
              const cmp = compareValues(a[k], b[k]);
              if (cmp !== 0) return cmp * (dir < 0 ? -1 : 1);
            }
            return 0;
          });
        }
        if (state.limitCount !== null) results = results.slice(0, state.limitCount);
        return results.map((doc) => {
          const populated = applyPopulates(doc, state.populates, store);
          return wrapDoc(collectionName, populated, state.selectSpec);
        });
      });
    },
    findOne(filter = {}) {
      return buildQuery((state) => {
        const store = readStore();
        const found = (store[collectionName] || []).find((doc) => matchesFilter(doc, filter));
        if (!found) return null;
        const populated = applyPopulates(found, state.populates, store);
        return wrapDoc(collectionName, populated, state.selectSpec);
      });
    },
    findById(id) {
      return this.findOne({ _id: id });
    },
    async create(payload) {
      const store = readStore();
      const list = store[collectionName] || [];
      const doc = normalizeDoc(payload, schemaSpec, true);
      ensureUnique(list, doc);
      list.push(doc);
      store[collectionName] = list;
      writeStore(store);
      return wrapDoc(collectionName, doc);
    },
    async insertMany(items) {
      const store = readStore();
      const list = store[collectionName] || [];
      const created = [];
      for (const item of items) {
        const doc = normalizeDoc(item, schemaSpec, true);
        ensureUnique(list, doc);
        list.push(doc);
        created.push(wrapDoc(collectionName, doc));
      }
      store[collectionName] = list;
      writeStore(store);
      return created;
    },
    async findByIdAndUpdate(id, updates) {
      const store = readStore();
      const list = store[collectionName] || [];
      const idx = list.findIndex((item) => String(item._id) === String(id));
      if (idx === -1) return null;
      const cleanUpdates = { ...updates };
      delete cleanUpdates._id;
      delete cleanUpdates.createdAt;
      const merged = normalizeDoc({ ...list[idx], ...cleanUpdates, _id: list[idx]._id }, schemaSpec, false);
      ensureUnique(list, merged, list[idx]._id);
      list[idx] = merged;
      store[collectionName] = list;
      writeStore(store);
      return wrapDoc(collectionName, merged);
    },
    async findByIdAndDelete(id) {
      const store = readStore();
      const list = store[collectionName] || [];
      const idx = list.findIndex((item) => String(item._id) === String(id));
      if (idx === -1) return null;
      const [removed] = list.splice(idx, 1);
      store[collectionName] = list;
      writeStore(store);
      return wrapDoc(collectionName, removed);
    },
    async countDocuments(filter = {}) {
      const store = readStore();
      return (store[collectionName] || []).filter((doc) => matchesFilter(doc, filter)).length;
    },
  };
}

export function getLocalDbPath() {
  ensureStore();
  return DB_FILE;
}
