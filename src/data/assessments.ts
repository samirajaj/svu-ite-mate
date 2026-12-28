import { resolveLocalTime } from "../shared/time.ts";
import { addCourse, saveEntry, type Plan, type Database } from "./planner.ts";
import {
  timetable,
  saveClass,
  type ClassCandidate,
  type Status,
} from "./university.ts";

type Row = {
  code: string;
  term: string;
  start: string;
  end: string;
  finish: number;
  time: number;
  zone: string;
  score: number | null;
  kind: string;
  status: string;
  location: string;
  section?: string;
};
export type Candidate = Row & {
  type: "exam";
  reason: Status;
  fillVenue?: number;
};
export type Selection = Candidate | ClassCandidate;

function parseRow(line: string, zone: string): Row | null {
  const fields = line.split("\t").map((x) => x.trim());
  if (fields.length < 6 || fields.length > 7) return null;
  const [position, , name, from, to, status, raw = ""] = fields;
  if (!position || !/^\d+$/.test(position) || !name || !from || !to || !status)
    return null;
  const match =
    /^ITE_([A-Z]{2,6}\d{3})(?:_(?:[FS]\d{2})?C\d+)+_([FS]\d{2})_(final|assignment_\d+)_(\d{4}-\d{2}-\d{2})(?:_[A-Za-z]+)*$/.exec(
      name,
    );
  if (!match || match[4] !== from.slice(0, 10)) return null;
  const start = from.replace(" ", "T"),
    end = to.replace(" ", "T");
  const time = resolveLocalTime(start, zone),
    finish = resolveLocalTime(end, zone);
  if (
    time === null ||
    finish === null ||
    finish < time ||
    (match[3] === "final" && time === finish)
  )
    return null;
  if (
    !["Archive", "Checking"].includes(status) ||
    (raw !== "" && (!/^\d{1,3}(\.\d+)?$/.test(raw) || Number(raw) > 100))
  )
    return null;
  return {
    code: match[1]!,
    term: match[2]!,
    kind: match[3]!,
    status,
    location: "",
    time,
    start,
    finish,
    end,
    zone,
    score: raw === "" ? null : Number(raw),
  };
}

export function preview(text: string, plan: Plan, zone: string, now: number) {
  if (text.length > 100000) throw new Error("Input too large");
  const lines = text.split(/\r?\n/);
  const header = lines.findIndex(
    (line) =>
      line.trim().replace(/\s+/g, " ").toLowerCase() ===
      "# alert assessment start time end time status action",
  );
  if (header < 0 || lines.length > 600) throw new Error("Unrecognized table");
  let skipped = 0,
    archived = 0;
  const rows: Row[] = [];
  const archive: Row[] = [];
  for (const line of lines.slice(header + 1)) {
    if (!line.trim() || line.startsWith("Copyright")) continue;
    const row = parseRow(line, zone);
    if (!row) {
      skipped++;
      continue;
    }
    if (row.status === "Archive") {
      archive.push(row);
      archived++;
      continue;
    }
    if (row.kind !== "final" || row.time < now || row.score !== null) {
      skipped++;
      continue;
    }
    rows.push(row);
  }
  return { ...matchExams(rows, plan, skipped), archived, archive };
}

export function previewTimetable(text: string, plan: Plan, zone: string) {
  const { rows, skipped } = timetable(text, zone);
  return { ...matchExams(rows, plan, skipped), archived: 0 };
}

function matchExams(rows: Row[], plan: Plan, skipped: number) {
  const candidates: Candidate[] = [];
  for (const row of rows) {
    const prior = candidates.find(
      (c) => c.term === row.term && c.code === row.code,
    );
    if (prior) {
      if (
        prior.start !== row.start ||
        prior.end !== row.end ||
        prior.location !== row.location ||
        prior.section !== row.section
      )
        prior.reason = "conflict";
      skipped++;
      continue;
    }
    const course = plan.courses.find(
      (c) => c.term === row.term && c.code === row.code,
    );
    const existing = plan.entries.filter(
      (e) => e.courseId === course?.id && e.kind === "exam",
    );
    const same = existing.find(
      (e) => e.time === row.time && e.endTime === row.finish,
    );
    const fillVenue =
      same && !same.location && row.location ? same.id : undefined;
    let reason: Status = existing.length ? "conflict" : "ready";
    if (same && existing.length === 1) {
      if (fillVenue) reason = "ready";
      else if (!row.location || row.location === same.location)
        reason = "existing";
    }
    if (row.section && course?.section && course.section !== row.section)
      reason = "conflict";
    candidates.push({
      type: "exam",
      ...row,
      reason,
      fillVenue: reason === "ready" ? fillVenue : undefined,
    });
  }
  return { candidates, skipped };
}

// Only selected academic fields and explicitly opted-in instructor details are saved.
export async function accept(db: Database, rows: Selection[]) {
  if (!rows.length || rows.some((row) => row.reason !== "ready"))
    throw new Error("Preview needs review");
  await db.execAsync("BEGIN IMMEDIATE");
  try {
    for (const row of rows) {
      if (row.type === "class") {
        await saveClass(db, row);
        continue;
      }
      await addCourse(db, { term: row.term, code: row.code, name: row.code });
      const [course] = await db.getAllAsync<{
        id: number;
        section: string | null;
      }>(
        "SELECT id,section FROM registrations WHERE term=? AND code=?",
        row.term,
        row.code,
      );
      if (!course) throw new Error("Missing registration");
      if (row.section) {
        if (course.section && course.section !== row.section)
          throw new Error("Section changed");
        if (!course.section)
          await db.runAsync(
            "UPDATE registrations SET section=? WHERE id=?",
            row.section,
            course.id,
          );
      }
      const existing = await db.getAllAsync<{ id: number }>(
        "SELECT id FROM events WHERE courseId=? AND kind='exam'",
        course.id,
      );
      if (
        row.fillVenue &&
        existing.length === 1 &&
        existing[0]?.id === row.fillVenue
      ) {
        const saved = await db.runAsync(
          "UPDATE events SET location=? WHERE id=? AND time=? AND endTime=? AND location=''",
          row.location,
          row.fillVenue,
          row.time,
          row.finish,
        );
        if (!saved.changes) throw new Error("Location changed");
        continue;
      }
      if (
        row.fillVenue ||
        existing.length ||
        resolveLocalTime(row.start, row.zone) !== row.time
      )
        throw new Error("Preview changed");
      await saveEntry(db, {
        courseId: course.id,
        kind: "exam",
        time: row.time,
        endTime: row.finish,
        zone: row.zone,
        location: row.location,
        title: row.code,
      });
    }
    await db.execAsync("COMMIT");
    return { changes: rows.length };
  } catch (error) {
    await db.execAsync("ROLLBACK");
    throw error;
  }
}
