import { DatabaseSync } from "node:sqlite";
import type { Database } from "../src/data/planner.ts";

export function fixture() {
  const db = new DatabaseSync(":memory:");
  return {
    execAsync: async (sql: string) => db.exec(sql),
    getAllAsync: async <T>(sql: string, ...args: (string | number)[]) =>
      db.prepare(sql).all(...args) as T[],
    runAsync: async (sql: string, ...args: (string | number)[]) => {
      const r = db.prepare(sql).run(...args);
      return {
        changes: Number(r.changes),
        lastInsertRowId: Number(r.lastInsertRowid),
      };
    },
  } as Database;
}
