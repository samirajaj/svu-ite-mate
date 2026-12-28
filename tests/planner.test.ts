import { test } from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import {
  migrate,
  addCourse,
  loadPlan,
  saveEntry,
  savePreferences,
  removeCourse,
  setSubmitted,
  upcoming,
  simultaneous,
  removeEntry,
} from "../src/data/planner.ts";

function fixture() {
  const db = new DatabaseSync(":memory:");
  return {
    execAsync: async (sql: string) => db.exec(sql),
    getAllAsync: async <T>(sql: string) => db.prepare(sql).all() as T[],
    runAsync: async (sql: string, ...args: (string | number)[]) => {
      const r = db.prepare(sql).run(...args);
      return {
        changes: Number(r.changes),
        lastInsertRowId: Number(r.lastInsertRowid),
      };
    },
  } as Parameters<typeof migrate>[0];
}
const course = { term: " f٢٥ ", code: "test۱۰۱", name: "مصطلحات" };
const exam = {
  courseId: 1,
  kind: "exam" as const,
  title: "Exam",
  location: "Demo",
  time: Date.UTC(2026, 11, 30, 12),
  zone: "Asia/Damascus",
};
test("reopening preserves preferences and separates attempts by term", async () => {
  const db = fixture();
  await migrate(db);
  await savePreferences(db, { locale: "ar", theme: "dark" });
  await addCourse(db, course);
  assert.equal(
    (await addCourse(db, { ...course, code: "TEST101" })).changes,
    0,
  );
  await addCourse(db, { ...course, term: "S26" });
  await migrate(db);
  const plan = await loadPlan(db, "en");
  assert.deepEqual(
    plan.courses.map((c) => c.term),
    ["S26", "F25"],
  );
  assert.equal(plan.preferences.locale, "ar");
  assert.equal(plan.preferences.theme, "dark");
  await assert.rejects(addCourse(db, { ...course, code: "" }));
});
test("a failed migration rolls back and newer versions are left alone", async () => {
  const db = fixture();
  await db.execAsync("CREATE TABLE events(legacy TEXT)");
  await assert.rejects(migrate(db));
  assert.equal(
    (
      await db.getAllAsync(
        "SELECT name FROM sqlite_master WHERE name='registrations'",
      )
    ).length,
    0,
  );
  await db.execAsync("PRAGMA user_version = 2");
  await assert.rejects(migrate(db), /Unsupported/);
});
test("rejects orphan, malformed and duplicate events", async () => {
  const db = fixture();
  await migrate(db);
  await assert.rejects(saveEntry(db, exam));
  await addCourse(db, course);
  await assert.rejects(saveEntry(db, { ...exam, time: NaN }));
  await assert.rejects(saveEntry(db, { ...exam, zone: "bad zone" }));
  await saveEntry(db, exam);
  assert.equal((await saveEntry(db, exam)).changes, 0);
});
test("rescheduling, submission, simultaneous starts and scoped deletion", async () => {
  const db = fixture();
  await migrate(db);
  await addCourse(db, course);
  await saveEntry(db, exam);
  await saveEntry(db, { ...exam, kind: "assignment", title: "Project" });
  let plan = await loadPlan(db, "ar");
  assert.ok(simultaneous(plan.entries, plan.entries[0]!));
  await setSubmitted(db, 2, true);
  assert.equal((await setSubmitted(db, 1, true)).changes, 0);
  await saveEntry(db, { ...exam, id: 1, time: exam.time + 60000 });
  plan = await loadPlan(db, "ar");
  assert.deepEqual(
    upcoming(plan.entries, exam.time).map((e) => e.id),
    [1],
  );
  assert.equal(upcoming(plan.entries, exam.time + 60001).length, 0);
  await removeEntry(db, 1);
  assert.equal((await loadPlan(db, "ar")).entries.length, 1);
  await removeCourse(db, 1);
  assert.equal((await loadPlan(db, "ar")).entries.length, 0);
});
