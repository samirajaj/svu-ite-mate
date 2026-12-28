import { resolveLocalTime } from "../shared/time.ts";
import { addCourse, saveEntry, type Plan } from "./planner.ts";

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
};
export type Candidate = Row & { reason: "ready" | "existing" | "conflict" };
type Database = Parameters<typeof addCourse>[0];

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
  const candidates: Candidate[] = [];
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
    const prior = candidates.find(
      (c) => c.term === row.term && c.code === row.code,
    );
    if (prior) {
      if (prior.start !== row.start || prior.end !== row.end)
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
    const reason = existing.some(
      (e) => e.time === row.time && e.endTime === row.finish,
    )
      ? "existing"
      : existing.length
        ? "conflict"
        : "ready";
    candidates.push({ ...row, reason });
  }
  return { candidates, archived, skipped, archive };
}

// No raw input, grade, instructor, personal header or center guess crosses this boundary.
export async function accept(db: Database, rows: Candidate[]) {
  if (!rows.length || rows.some((row) => row.reason !== "ready"))
    throw new Error("Preview needs review");
  await db.execAsync("BEGIN IMMEDIATE");
  try {
    for (const row of rows) {
      await addCourse(db, { term: row.term, code: row.code, name: row.code });
      const [course] = await db.getAllAsync<{ id: number }>(
        "SELECT id FROM registrations WHERE term=? AND code=?",
        row.term,
        row.code,
      );
      if (!course) throw new Error("Missing registration");
      const existing = await db.getAllAsync(
        "SELECT id FROM events WHERE courseId=? AND kind='exam'",
        course.id,
      );
      if (existing.length || resolveLocalTime(row.start, row.zone) !== row.time)
        throw new Error("Preview changed");
      await saveEntry(db, {
        courseId: course.id,
        kind: "exam",
        time: row.time,
        endTime: row.finish,
        zone: row.zone,
        location: "",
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
