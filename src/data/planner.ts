import type { SQLiteDatabase } from "expo-sqlite";
import type { Session } from "./university.ts";

export type Database = Pick<
  SQLiteDatabase,
  "execAsync" | "getAllAsync" | "runAsync"
>;
export type Locale = "ar" | "en";
export type Theme = "light" | "dark" | "system";
export type Course = {
  id: number;
  term: string;
  code: string;
  name: string;
  section?: string | null;
  sessions?: Session[];
};
export type Entry = {
  id: number;
  courseId: number;
  kind: "exam" | "assignment" | "lecture";
  title: string;
  time: number;
  endTime?: number | null;
  zone: string;
  location: string;
  completed: number;
};
export type Preferences = { locale: Locale; theme: Theme };
export type Plan = {
  courses: Course[];
  entries: Entry[];
  preferences: Preferences;
};

export async function migrate(db: Database) {
  await db.execAsync("PRAGMA foreign_keys = ON; PRAGMA journal_mode = WAL;");
  const [version] = await db.getAllAsync<{ user_version: number }>(
    "PRAGMA user_version",
  );
  if (version?.user_version === 3) return;
  if (
    version?.user_version !== 0 &&
    version?.user_version !== 1 &&
    version?.user_version !== 2
  )
    throw new Error("Unsupported database version");
  await db.execAsync("BEGIN IMMEDIATE");
  try {
    if (version.user_version === 0)
      await db.execAsync(`
      CREATE TABLE registrations (
        id INTEGER PRIMARY KEY, term TEXT NOT NULL, code TEXT NOT NULL, name TEXT NOT NULL,
        UNIQUE(term, code)
      );
      CREATE TABLE events (
        id INTEGER PRIMARY KEY, courseId INTEGER NOT NULL REFERENCES registrations(id) ON DELETE CASCADE,
        kind TEXT NOT NULL CHECK(kind IN ('exam','assignment','lecture')), title TEXT NOT NULL,
        time INTEGER NOT NULL, zone TEXT NOT NULL, location TEXT NOT NULL,
        completed INTEGER NOT NULL DEFAULT 0 CHECK(completed IN (0,1)),
        UNIQUE(courseId,kind,title,time)
      );
      CREATE INDEX events_time ON events(time);
      CREATE TABLE preferences (
        id INTEGER PRIMARY KEY CHECK(id=1),
        locale TEXT NOT NULL CHECK(locale IN ('ar','en')),
        theme TEXT NOT NULL CHECK(theme IN ('light','dark','system'))
      );
    `);
    if (version.user_version < 2)
      await db.execAsync(`
      ALTER TABLE events ADD COLUMN endTime INTEGER CHECK(endTime IS NULL OR endTime > time);
    `);
    await db.execAsync(`
      ALTER TABLE registrations ADD COLUMN section TEXT;
      CREATE TABLE sessions (
        courseId INTEGER NOT NULL REFERENCES registrations(id) ON DELETE CASCADE,
        day TEXT NOT NULL, start TEXT NOT NULL, end TEXT NOT NULL,
        tutor TEXT NOT NULL, contact TEXT NOT NULL,
        PRIMARY KEY(courseId,day,start,end,tutor,contact)
      );
      PRAGMA user_version = 3;
      COMMIT;
    `);
  } catch (error) {
    await db.execAsync("ROLLBACK");
    throw error;
  }
}

export async function loadPlan(db: Database, locale: Locale): Promise<Plan> {
  const sessions = await db.getAllAsync<Session & { courseId: number }>(
    "SELECT * FROM sessions ORDER BY day,start,tutor",
  );
  const [settings] = await db.getAllAsync<Preferences>(
    "SELECT locale, theme FROM preferences",
  );
  return {
    preferences: settings ?? { locale, theme: "system" },
    courses: (
      await db.getAllAsync<Course>(
        "SELECT * FROM registrations ORDER BY id DESC",
      )
    ).map((course) => ({
      ...course,
      sessions: sessions.filter((s) => s.courseId === course.id),
    })),
    entries: await db.getAllAsync<Entry>(
      "SELECT * FROM events ORDER BY time, id",
    ),
  };
}

export function savePreferences(db: Database, { locale, theme }: Preferences) {
  return db.runAsync(
    "INSERT INTO preferences VALUES (1,?,?) ON CONFLICT(id) DO UPDATE SET locale=excluded.locale, theme=excluded.theme",
    locale,
    theme,
  );
}

export function identifier(value: string) {
  return value
    .trim()
    .replace(/[٠-٩۰-۹]/g, (d) => String(d.charCodeAt(0) % 16))
    .toUpperCase();
}

export async function addCourse(db: Database, course: Omit<Course, "id">) {
  const term = identifier(course.term),
    code = identifier(course.code),
    name = course.name.trim();
  if (
    ![term, code].every((v) => /^[A-Z0-9_-]{1,24}$/.test(v)) ||
    !name ||
    name.length > 100
  )
    throw new Error("Invalid course");
  return db.runAsync(
    "INSERT INTO registrations(term,code,name) VALUES(?,?,?) ON CONFLICT(term,code) DO NOTHING",
    term,
    code,
    name,
  );
}

export async function saveEntry(
  db: Database,
  entry: Omit<Entry, "id" | "completed"> & { id?: number },
) {
  const { courseId, kind, time, zone, id, endTime = null } = entry;
  const title = entry.title.trim(),
    location = entry.location.trim();
  if (
    !title ||
    title.length > 100 ||
    location.length > 140 ||
    !Number.isSafeInteger(time) ||
    (endTime !== null &&
      (!Number.isSafeInteger(endTime) ||
        endTime <= time ||
        !Number.isFinite(new Date(endTime).getTime()))) ||
    !Number.isFinite(new Date(time).getTime())
  )
    throw new Error("Invalid entry");
  new Intl.DateTimeFormat("en", { timeZone: zone });
  if (id !== undefined)
    return db.runAsync(
      "UPDATE events SET title=?, time=?, zone=?, location=?, endTime=? WHERE id=? AND courseId=? AND kind=?",
      title,
      time,
      zone,
      location,
      endTime,
      id,
      courseId,
      kind,
    );
  return db.runAsync(
    "INSERT INTO events(courseId,kind,title,time,zone,location,endTime) VALUES (?,?,?,?,?,?,?) ON CONFLICT DO NOTHING",
    courseId,
    kind,
    title,
    time,
    zone,
    location,
    endTime,
  );
}
export function setSubmitted(db: Database, id: number, submitted: boolean) {
  return db.runAsync(
    "UPDATE events SET completed=? WHERE id=? AND kind='assignment'",
    Number(submitted),
    id,
  );
}
export function removeEntry(db: Database, id: number) {
  return db.runAsync("DELETE FROM events WHERE id=?", id);
}
export function removeCourse(db: Database, id: number) {
  return db.runAsync("DELETE FROM registrations WHERE id=?", id);
}

export function upcoming(entries: Entry[], now: number) {
  return entries.filter((entry) => !entry.completed && entry.time >= now);
}
export function simultaneous(entries: Entry[], event: Entry) {
  return (
    !event.completed &&
    entries.some(
      (other) =>
        other.id !== event.id &&
        !other.completed &&
        (event.time === other.time ||
          (event.time < (other.endTime ?? other.time + 1) &&
            other.time < (event.endTime ?? event.time + 1))),
    )
  );
}
