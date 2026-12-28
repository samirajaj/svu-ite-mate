import { test } from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { migrate, simultaneous } from "../src/data/planner.ts";

test("upgrading v1 keeps dates with an unknown end time", async () => {
  const sqlite = new DatabaseSync(":memory:");
  sqlite.exec(
    "CREATE TABLE registrations(id INTEGER PRIMARY KEY); CREATE TABLE events(id INTEGER PRIMARY KEY,time INTEGER NOT NULL); INSERT INTO events VALUES(1,123); PRAGMA user_version=1;",
  );
  await migrate({
    execAsync: async (sql: string) => sqlite.exec(sql),
    getAllAsync: async <T>(query: string) => sqlite.prepare(query).all() as T[],
  } as Parameters<typeof migrate>[0]);
  const saved = sqlite.prepare("SELECT * FROM events").get();
  assert.equal(saved?.time, 123);
  assert.equal(saved?.endTime, null);
  assert.equal(sqlite.prepare("PRAGMA user_version").get()?.user_version, 3);
  sqlite.close();
});

test("adjacent intervals are distinct, intersecting appointments are flagged", () => {
  const first = {
    id: 1,
    courseId: 12,
    title: "One",
    kind: "exam" as const,
    location: "",
    time: 1000,
    endTime: 2000,
    zone: "UTC",
    completed: 0,
  };
  assert.equal(
    simultaneous([{ ...first, id: 2, time: 2000, endTime: 3000 }], first),
    false,
  );
  assert.equal(
    simultaneous([{ ...first, id: 2, time: 1500, endTime: 3000 }], first),
    true,
  );
});
