import mongoose from "mongoose";
import { getLocalDbPath } from "./localStore.js";

let usingLocalDb = false;

/** Return whether the server is running against the local JSON store. */
export function isLocalMode() {
  return usingLocalDb;
}

/** Connect to MongoDB, falling back to local JSON storage if configured or offline. */
export async function connectDB() {
  if (process.env.USE_LOCAL_DB === "true") {
    usingLocalDb = true;
    console.log(`Using local JSON database: ${getLocalDbPath()}`);
    return { mode: "local" };
  }

  const uri = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/college_canteen";
  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 2000 });
    usingLocalDb = false;
    return { mode: "mongo" };
  } catch (err) {
    if (process.env.USE_LOCAL_DB === "false") {
      throw err;
    }
    usingLocalDb = true;
    console.warn(`MongoDB unavailable (${err.message}); using local JSON database: ${getLocalDbPath()}`);
    return { mode: "local" };
  }
}

/** Disconnect MongoDB if active. */
export async function disconnectDB() {
  if (!usingLocalDb && mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}

/** Proxy a Mongoose model to automatically delegate to localStore in local mode. */
export function createModelProxy(mongooseModel, localModel) {
  return new Proxy(mongooseModel, {
    get(target, prop) {
      const active = usingLocalDb ? localModel : target;
      const value = active[prop];
      return typeof value === "function" ? value.bind(active) : value;
    },
  });
}
