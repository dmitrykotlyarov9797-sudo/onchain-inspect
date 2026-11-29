import { db } from "./db.js";

export function runInTransaction<T>(
  callback: () => T
): T {
  return db.transaction(callback)();
}
