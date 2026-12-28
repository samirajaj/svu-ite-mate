import {
  identifier,
  type Plan,
  type Course,
  addCourse,
  type Database,
} from "./planner.ts";
import { resolveLocalTime } from "../shared/time.ts";

export type Status = "ready" | "existing" | "conflict";
export type Session = {
  day: string;
  start: string;
  end: string;
  tutor: string;
  contact: string;
};
export type ClassCandidate = {
  type: "class";
  name: string;
  term: string;
  code: string;
  section: string;
  sessions: Session[];
  reason: Status;
};

const clock = /^([01]\d|2[0-3]):[0-5]\d$/;
export const days = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];
export function classes(text: string, plan: Plan, includeTutors: boolean) {
  if (text.length > 100000) throw new Error("Input too large");
  const lines = text.split(/\r?\n/);
  const heading = lines.findIndex(
    (l) =>
      l.trim().replace(/\s+/g, " ").toLowerCase() ===
      "course term class tutor tutor mail session time",
  );
  if (heading < 0 || lines.length > 600)
    throw new Error("Missing class headings");
  const groups = new Map<string, ClassCandidate>();
  let skipped = 0;
  for (const line of lines.slice(heading + 1)) {
    if (!line.trim()) continue;
    if (/^\s*Choose A Program/i.test(line)) break;
    const parts = line.split("\t").map((s) => s.trim());
    const [
      name = "",
      rawTerm = "",
      rawSection = "",
      tutor = "",
      contact = "",
      when = "",
    ] = parts;
    const term = identifier(rawTerm);
    const section = identifier(rawSection);
    const parsed =
      /^ITE_([A-Z]{2,6}\d{3})_((?:[FS]\d{2})?C\d{1,4})_([FS]\d{2})$/.exec(
        section,
      );
    const code = parsed?.[1];
    const [day = "", start = "", end = "", extra] = when.split("_");
    if (
      parts.length !== 6 ||
      !code ||
      parsed?.[3] !== term ||
      !name ||
      name.length > 100 ||
      tutor.length > 150 ||
      contact.length > 150 ||
      extra !== undefined ||
      !days.includes(day) ||
      !clock.test(start) ||
      !clock.test(end) ||
      start >= end
    ) {
      skipped++;
      continue;
    }
    const key = term + "/" + code;
    const candidate: ClassCandidate = groups.get(key) ?? {
      type: "class",
      name,
      term,
      code,
      section,
      sessions: [],
      reason: "ready",
    };
    if (candidate.section !== section || candidate.name !== name)
      candidate.reason = "conflict";
    const session = {
      day,
      start,
      end,
      tutor: includeTutors ? tutor : "",
      contact: includeTutors ? contact : "",
    };
    if (!candidate.sessions.some((s) => sameSession(s, session)))
      candidate.sessions.push(session);
    groups.set(key, candidate);
  }
  for (const item of groups.values()) {
    const existing = plan.courses.find(
      (c) => c.term === item.term && c.code === item.code,
    );
    if (!existing || item.reason === "conflict") continue;
    item.reason = classStatus(existing, item);
  }
  return { candidates: [...groups.values()], skipped, archived: 0 };
}
function sameSession(a: Session, b: Session) {
  return (
    a.day === b.day &&
    a.start === b.start &&
    a.end === b.end &&
    a.tutor === b.tutor &&
    a.contact === b.contact
  );
}
function classStatus(existing: Course, item: ClassCandidate): Status {
  if (existing.name !== item.name && existing.name !== existing.code)
    return "conflict";
  if (!existing.section) return "ready";
  if (existing.section !== item.section) return "conflict";
  const saved = existing.sessions ?? [];
  if (!saved.length) return "ready";
  return saved.length === item.sessions.length &&
    item.sessions.every((s) => saved.some((b) => sameSession(s, b)))
    ? "existing"
    : "conflict";
}

export async function saveClass(db: Database, item: ClassCandidate) {
  await addCourse(db, item);
  const [course] = await db.getAllAsync<Course>(
    "SELECT * FROM registrations WHERE term=? AND code=?",
    item.term,
    item.code,
  );
  if (!course) throw new Error("Missing registration");
  course.sessions = await db.getAllAsync<Session>(
    "SELECT * FROM sessions WHERE courseId=?",
    course.id,
  );
  if (classStatus(course, item) !== "ready")
    throw new Error("Class has changed");
  await db.runAsync(
    "UPDATE registrations SET section=?, name=? WHERE id=?",
    item.section,
    item.name,
    course.id,
  );
  for (const session of item.sessions) {
    await db.runAsync(
      "INSERT INTO sessions(courseId,day,start,end,tutor,contact) VALUES (?,?,?,?,?,?)",
      course.id,
      session.day,
      session.start,
      session.end,
      session.tutor,
      session.contact,
    );
  }
}

const tableHeader =
  /#\s*Course\s*Class\s*Date\s*Start\s*Time\s*End\s*Time\s*Duration\s*Telecenter/i;
export function timetable(text: string, zone: string) {
  if (!zone || text.length > 100000) throw new Error("Invalid timetable");
  const header = tableHeader.exec(text);
  if (!header) throw new Error("Missing timetable headings");
  // The portal can collapse a complete HTML table onto one line.
  const body = text
    .slice(header.index + header[0].length)
    .split(/https?:\/\/|Copyright|Choose A Program/i, 1)[0]!
    .trim();
  const starts = [...body.matchAll(/\d{1,3}\s*[A-Z]{2,6}\d{3}\s*ITE_/g)];
  if (!starts.length || starts.length > 200)
    throw new Error("No supported rows");
  let skipped = 0;
  const rows = [];
  for (const [i, match] of starts.entries()) {
    const line = body.slice(match.index, starts[i + 1]?.index).trim();
    if (line.length > 450) {
      skipped++;
      continue;
    }
    const fields =
      /^\d{1,3}\s*([A-Z]{2,6}\d{3})\s*(ITE_([A-Z]{2,6}\d{3})_(?:[FS]\d{2})?C\d{1,4}_([FS]\d{2}))\s*(\d{4}-\d{2}-\d{2})\s*(\d{2}:\d{2}:\d{2})\s*(\d{2}:\d{2}:\d{2})\s*(\d{1,2})\s*Hours?\s*,\s*(\d{1,2})\s*Minutes?\s*([\w.-]{2,60}\s*\/\s*[\p{L} .'-]{1,70})$/u.exec(
        line,
      );
    if (!fields) {
      skipped++;
      continue;
    }
    const [
      ,
      code,
      section,
      sectionCode,
      term,
      date,
      from,
      to,
      hours,
      minutes,
      location,
    ] = fields;
    const start = date + "T" + from,
      end = date + "T" + to;
    const time = resolveLocalTime(start, zone),
      finish = resolveLocalTime(end, zone);
    if (
      !code ||
      code !== sectionCode ||
      !term ||
      !location ||
      time === null ||
      finish === null ||
      time >= finish ||
      Number(minutes) > 59 ||
      finish - time !== (Number(hours) * 60 + Number(minutes)) * 60000
    ) {
      skipped++;
      continue;
    }
    rows.push({
      code,
      term,
      section,
      start,
      end,
      finish,
      time,
      zone,
      location: location.trim(),
      score: null,
      kind: "final",
      status: "Timetable",
    });
  }
  return { rows, skipped };
}
