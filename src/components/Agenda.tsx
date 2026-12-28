import { useState, useEffect } from "react";
import { View } from "react-native";
import type { Plan, Entry, Course } from "../data/planner";
import { upcoming, simultaneous } from "../data/planner";
import { Label, IconAction, Action, useDisplay } from "./controls";
import { cn } from "../lib/utils";
import { Meetings, Venue } from "./UniversityDetails";

type Props = {
  plan: Plan;
  importTable: () => void;
  addCourse: () => void;
  open: (course: Course, entry?: Entry) => void;
  remove: (item: Course | Entry) => void;
  toggle: (entry: Entry) => void;
};

export function Agenda({
  plan,
  importTable,
  addCourse,
  open,
  remove,
  toggle,
}: Props) {
  const { t, locale } = useDisplay();
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(timer);
  }, []);
  const next = upcoming(plan.entries, now)[0];
  const minutes = next ? Math.ceil((next.time - now) / 60000) : 0;
  const countdown =
    minutes >= 1440
      ? Math.floor(minutes / 1440) +
        " " +
        t.days +
        " · " +
        Math.floor((minutes % 1440) / 60) +
        " " +
        t.hours
      : minutes >= 60
        ? Math.floor(minutes / 60) +
          " " +
          t.hours +
          " · " +
          (minutes % 60) +
          " " +
          t.minutes
        : minutes > 0
          ? minutes + " " + t.minutes
          : t.now;
  const courses = new Map(plan.courses.map((c) => [c.id, c]));
  const row = (entry: Entry, featured: boolean) => {
    const course = courses.get(entry.courseId);
    if (!course) return null;
    return (
      <View
        key={entry.id}
        className={cn(
          "gap-1 py-4",
          featured ? "rounded-2xl bg-secondary px-4" : "border-t border-border",
        )}
      >
        <View className="flex-row items-center gap-1">
          <Label className="flex-1 text-sm text-muted-foreground">
            {t[entry.kind]} · {course.code} · {course.term}
          </Label>
          <IconAction
            icon="edit-2"
            label={t.edit + " " + entry.title}
            onPress={() => open(course, entry)}
          />
          <IconAction
            icon="trash-2"
            label={t.remove + " " + entry.title}
            onPress={() => remove(entry)}
          />
        </View>
        <Label strong className="text-xl leading-8">
          {entry.title}
        </Label>
        <Label>{course.name}</Label>
        <Label strong>
          {new Date(entry.time).toLocaleString(locale, {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
            timeZone: entry.zone,
            hour12: false,
          })}
        </Label>
        <Label className="text-sm text-muted-foreground">
          {entry.endTime
            ? "– " +
              new Date(entry.endTime).toLocaleString(locale, {
                dateStyle: "short",
                timeStyle: "short",
                timeZone: entry.zone,
                hour12: false,
              }) +
              " · "
            : null}
          {entry.zone}
          {entry.location ? " · " + entry.location : ""}
        </Label>
        <Venue location={entry.location} />
        {featured && (
          <Label strong className="text-primary">
            {countdown}
          </Label>
        )}
        {(entry.endTime ?? entry.time) < now && !entry.completed && (
          <Label>{t.past}</Label>
        )}
        {simultaneous(plan.entries, entry) && (
          <Label className="text-destructive">{t.collision}</Label>
        )}
        {entry.kind === "assignment" && (
          <Action variant="outline" onPress={() => toggle(entry)}>
            {entry.completed ? t.done + " · " + t.undo : t.submit}
          </Action>
        )}
      </View>
    );
  };
  return (
    <>
      <View className="flex-row items-center gap-2 py-2">
        <View className="flex-1">
          <Label role="heading" strong className="text-3xl leading-[48px]">
            {t.today}
          </Label>
          <Label className="text-sm text-muted-foreground">{t.local}</Label>
        </View>
        {plan.courses.length > 0 && (
          <IconAction
            icon="download"
            label={t.importTable}
            onPress={importTable}
          />
        )}
      </View>
      {next && (
        <>
          <Label strong>{t.next}</Label>
          {row(next, true)}
        </>
      )}
      {!plan.courses.length ? (
        <View className="gap-4 rounded-3xl bg-secondary p-5">
          <Label strong className="text-2xl leading-10">
            {t.empty}
          </Label>
          <Label>{t.intro}</Label>
          <View className="gap-3">
            <Action onPress={importTable}>{t.importTable}</Action>
            <Action variant="outline" onPress={addCourse}>
              {t.add}
            </Action>
          </View>
        </View>
      ) : (
        <>
          <View className="flex-row items-center justify-between">
            <Label strong className="text-xl">
              {t.courses}
            </Label>
            <IconAction icon="plus" label={t.add} onPress={addCourse} />
          </View>
          {!plan.entries.length && <Label>{t.nothing}</Label>}
          {plan.courses.map((course) => (
            <View
              key={course.id}
              className="flex-row items-center gap-1 border-t border-border pt-3"
            >
              <View className="flex-1">
                <Label strong>{course.name}</Label>
                <Label className="text-sm text-muted-foreground">
                  {course.code} · {course.term}
                </Label>
                {course.section && (
                  <Label className="text-sm">{course.section}</Label>
                )}
                {course.sessions?.length ? (
                  <Meetings sessions={course.sessions} />
                ) : null}
              </View>
              <IconAction
                icon="calendar"
                label={t.schedule + " " + course.name}
                onPress={() => open(course)}
              />
              <IconAction
                icon="trash-2"
                label={t.remove + " " + course.name}
                onPress={() => remove(course)}
              />
            </View>
          ))}
        </>
      )}
      {plan.entries.length > (next ? 1 : 0) && (
        <>
          <Label strong className="text-xl">
            {t.rest}
          </Label>
          {plan.entries.filter((e) => e !== next).map((e) => row(e, false))}
        </>
      )}
      <Label className="py-4 text-sm text-muted-foreground">
        {t.independent}
      </Label>
    </>
  );
}
