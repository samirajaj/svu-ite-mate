import { test } from "node:test";
import assert from "node:assert/strict";
import { fixture } from "./fixture.ts";
import { accept, preview, previewTimetable } from "../src/data/assessments.ts";
import { classes, timetable } from "../src/data/university.ts";
import { findCenter } from "../src/data/centers.ts";
import {
  migrate,
  loadPlan,
  removeCourse,
  saveEntry,
} from "../src/data/planner.ts";

const classHeader =
  "Ignored heading\nCourse\tTerm\tClass\tTutor\tTutor mail\tSession Time\n";
const meeting =
  "Mock Studies\tF81\tITE_DEMO901_C11_F81\tTutor A\taccount_a\tMonday_12:00_14:00";
const roster =
  classHeader +
  [
    meeting,
    meeting,
    meeting.replace("Tutor A", "Tutor B").replace("account_a", "account_b"),
    "Choose A Program",
  ].join("\n");
const examHeader =
  "#\tCourse\tClass\tDate\tStart Time\tEnd Time\tDuration\tTelecenter\n";
const date =
  "1\tDEMO901\tITE_DEMO901_C11_F81\t2082-03-17\t10:30:00\t11:45:00\t1 Hours,15 Minutes\tDEMO_tc / Exampletown";
const other =
  "2\tTEST902\tITE_TEST902_C5_F81\t2082-05-09\t08:30:00\t09:45:00\t1 Hours,15 Minutes\tDEMO2_tc / Exampletown";
const listing = examHeader + date;
const assessment =
  "#\talert\tAssessment\tStart Time\tEnd Time\tStatus\tAction\n1\t\tITE_DEMO901_C11_C12_F81_final_2082-03-17_Region\t2082-03-17 10:30:00\t2082-03-17 11:45:00\tChecking\t";

async function setup() {
  const db = fixture();
  await migrate(db);
  return { db, plan: await loadPlan(db, "en") };
}

test("one class and session per schedule by default, without tutor fields or dated events", async () => {
  const { db, plan } = await setup();
  const batch = classes(roster, plan, false);
  assert.equal(batch.candidates.length, 1);
  assert.equal(batch.candidates[0]?.sessions.length, 1);
  assert.doesNotMatch(
    JSON.stringify(batch),
    /Tutor A|account_|Ignored heading/,
  );
  await accept(db, batch.candidates);
  const saved = await loadPlan(db, "ar");
  assert.equal(saved.entries.length, 0);
  assert.equal(saved.courses[0]?.section, "ITE_DEMO901_C11_F81");
  assert.equal(saved.courses[0]?.sessions?.[0]?.tutor, "");
  assert.equal(classes(roster, saved, false).candidates[0]?.reason, "existing");
  await assert.rejects(accept(db, batch.candidates));
});

test("explicitly selected contacts survive reopening and are removed with the course", async () => {
  const { db, plan } = await setup();
  const batch = classes(roster, plan, true);
  await accept(db, batch.candidates);
  await migrate(db);
  const saved = await loadPlan(db, "en");
  assert.deepEqual(
    saved.courses[0]?.sessions?.map((s) => s.contact),
    ["account_a", "account_b"],
  );
  assert.equal(classes(roster, saved, true).candidates[0]?.reason, "existing");
  await removeCourse(db, saved.courses[0]!.id);
  assert.equal((await db.getAllAsync("SELECT * FROM sessions")).length, 0);
});

test("inconsistent sections, terms and invalid clocks cannot be saved", async () => {
  const { db, plan } = await setup();
  const batch = classes(
    classHeader +
      [
        meeting,
        meeting.replace("C11", "C12"),
        meeting.replace("_F81", "_S81"),
        meeting.replace("14:00", "12:00"),
      ].join("\n"),
    plan,
    false,
  );
  assert.equal(batch.skipped, 2);
  assert.equal(batch.candidates[0]?.reason, "conflict");
  await assert.rejects(accept(db, batch.candidates));
  assert.throws(() => classes(meeting, plan, false));
  assert.throws(() => classes(roster.repeat(500), plan, false));
});

test("compact tables and tabular text yield the same dates without page links", () => {
  const combined = listing + "\n" + other;
  const parsed = timetable(combined, "UTC");
  const collapsed =
    "Navigation\n" + combined.replace(/[\t\n]/g, "") + "\nhttps://example.org/";
  assert.deepEqual(timetable(collapsed, "UTC"), parsed);
  assert.equal(parsed.rows.length, 2);
  assert.equal(parsed.rows[0]?.location, "DEMO_tc / Exampletown");
  assert.equal(parsed.rows[1]?.time, Date.UTC(2082, 4, 9, 8, 30));
  assert.equal(parsed.rows[1]?.section, "ITE_TEST902_C5_F81");
});

test("timetable rejects mismatched codes, durations and impossible dates", () => {
  assert.throws(() => timetable(date, "UTC"));
  assert.throws(() => timetable(listing, ""));
  for (const bad of [
    listing.replace("ITE_DEMO", "ITE_MOCK"),
    listing.replace("15 Minutes", "16 Minutes"),
    listing.replace("03-17", "02-31"),
    listing.replace("10:30", "25:30"),
    listing.replace("DEMO_tc / Exampletown", ""),
  ]) {
    assert.equal(timetable(bad, "UTC").skipped, 1);
  }
});

test("timetable enriches an assessment, then My Classes completes its provisional registration", async () => {
  const { db, plan } = await setup();
  await accept(db, preview(assessment, plan, "UTC", 0).candidates);
  const dates = previewTimetable(listing, await loadPlan(db, "en"), "UTC");
  assert.equal(dates.candidates[0]?.fillVenue, 1);
  await accept(db, dates.candidates);
  const after = await loadPlan(db, "ar");
  assert.equal(after.entries.length, 1);
  assert.equal(after.entries[0]?.location, "DEMO_tc / Exampletown");
  assert.equal(
    previewTimetable(listing, after, "UTC").candidates[0]?.reason,
    "existing",
  );
  assert.equal(
    previewTimetable(listing.replace("DEMO_tc", "NEXT_tc"), after, "UTC")
      .candidates[0]?.reason,
    "conflict",
  );
  assert.equal(
    classes(roster.replaceAll("C11", "C13"), after, false).candidates[0]
      ?.reason,
    "conflict",
  );
  await accept(db, classes(roster, after, false).candidates);
  const complete = await loadPlan(db, "ar");
  assert.equal(complete.courses.length, 1);
  assert.equal(complete.courses[0]?.name, "Mock Studies");
  assert.equal(complete.courses[0]?.sessions?.length, 1);
});

test("stale previews cannot overwrite an edited venue or partially import a batch", async () => {
  const { db, plan } = await setup();
  await accept(db, preview(assessment, plan, "UTC", 0).candidates);
  const before = await loadPlan(db, "ar");
  const dates = previewTimetable(
    examHeader + other + "\n" + date,
    before,
    "UTC",
  );
  await saveEntry(db, { ...before.entries[0]!, location: "Manual" });
  await assert.rejects(accept(db, dates.candidates));
  const after = await loadPlan(db, "ar");
  assert.equal(after.courses.length, 1);
  assert.equal(after.courses[0]?.section, null);
  assert.equal(after.entries[0]?.location, "Manual");
});

test("exam section must agree with the selected class, even when saved after preview", async () => {
  const { db, plan } = await setup();
  const moved = listing.replace("C11", "C42");
  const stale = previewTimetable(moved, plan, "UTC");
  await accept(db, classes(roster, plan, false).candidates);
  await assert.rejects(accept(db, stale.candidates));
  const current = await loadPlan(db, "en");
  assert.equal(
    previewTimetable(moved, current, "UTC").candidates[0]?.reason,
    "conflict",
  );
  await accept(db, previewTimetable(listing, current, "UTC").candidates);
  assert.equal((await loadPlan(db, "en")).entries.length, 1);
});

test("offline center matching rejects ambiguous names and mismatched cities", () => {
  assert.equal(findCenter(" Qatar_tc / doha ")?.code, "Qatar_tc");
  for (const unknown of [
    "DEMO_tc / Exampletown",
    "Qatar",
    "Qatar_tc",
    "Qatar_tc / Exampletown",
    "Qatar_tc / Doha / Unknown",
  ]) {
    assert.equal(findCenter(unknown), undefined);
  }
});

test("v2 upgrade preserves a previous registration and its exam duration", async () => {
  const db = fixture();
  await db.execAsync(
    "CREATE TABLE registrations(id INTEGER PRIMARY KEY, code TEXT); INSERT INTO registrations VALUES (3,'DEMO901'); CREATE TABLE events(id INTEGER PRIMARY KEY,time INTEGER,endTime INTEGER); INSERT INTO events VALUES(5,110,220); PRAGMA user_version=2",
  );
  await migrate(db);
  const [course] = await db.getAllAsync<{
    section: string | null;
    code: string;
  }>("SELECT * FROM registrations");
  assert.equal(course?.section, null);
  assert.equal(course?.code, "DEMO901");
  assert.equal(
    (await db.getAllAsync<{ endTime: number }>("SELECT * FROM events"))[0]
      ?.endTime,
    220,
  );
  assert.equal((await db.getAllAsync("SELECT * FROM sessions")).length, 0);
});
