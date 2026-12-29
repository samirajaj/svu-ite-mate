import { useState, useEffect } from "react";
import { View } from "react-native";
import type { Plan, Entry, Course } from "../data/planner";
import { upcoming, simultaneous } from "../data/planner";
import { Label, IconAction, Action, useDisplay } from "./controls";
import { cn } from "../lib/utils";
import { Detail } from "./Identity";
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
    const day = (when: number) =>
      new Date(when).toLocaleDateString(locale, {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
        timeZone: entry.zone,
      });
    const clock = (when: number) =>
      new Date(when).toLocaleTimeString(locale, {
        hour: "2-digit",
        minute: "2-digit",
        timeZone: entry.zone,
        hourCycle: "h23",
      });
    const ends = entry.endTime
      ? " – " +
        (day(entry.time) === day(entry.endTime)
          ? ""
          : day(entry.endTime) + " · ") +
        clock(entry.endTime)
      : "";
    return (
      <View
        key={entry.id}
        className={cn(
          "gap-2",
          featured
            ? "rounded-xl border-t-4 border-brass bg-deep px-5 pb-5 pt-2"
            : "border-t border-border py-4",
        )}
      >
        <View className="flex-row items-center">
          <Label
            className={cn(
              "flex-1 text-sm",
              featured ? "text-frost" : "text-muted-foreground",
            )}
          >
            {t[entry.kind]} · {course.code} · {course.term}
          </Label>
          <IconAction
            inverse={featured}
            icon="edit-2"
            label={t.edit + " " + entry.title}
            onPress={() => open(course, entry)}
          />
          <IconAction
            inverse={featured}
            icon="trash-2"
            label={t.remove + " " + entry.title}
            onPress={() => remove(entry)}
          />
        </View>
        <View className="gap-0.5 pb-2">
          <Label
            strong
            className={cn("text-2xl leading-10", featured && "text-white")}
          >
            {entry.title}
          </Label>
          {course.name !== entry.title && (
            <Label
              className={featured ? "text-frost" : "text-muted-foreground"}
            >
              {course.name}
            </Label>
          )}
        </View>
        <Detail featured={featured} icon="calendar">
          {day(entry.time)}
        </Detail>
        <Detail featured={featured} icon="clock">
          {clock(entry.time) + ends + " · " + entry.zone}
        </Detail>
        {entry.location !== "" && (
          <Detail featured={featured} icon="map-pin">
            {entry.location}
          </Detail>
        )}
        <Venue location={entry.location} featured={featured} />
        {featured && (
          <View className="mt-2 flex-row flex-wrap items-center justify-between gap-2 border-t border-ocean pt-3">
            <Label className="text-frost">{t.remaining}</Label>
            <Label strong className="text-lg text-sand">
              {countdown}
            </Label>
          </View>
        )}
        {(entry.endTime ?? entry.time) < now && !entry.completed && (
          <Label>{t.past}</Label>
        )}
        {simultaneous(plan.entries, entry) && (
          <Label strong className={featured ? "text-sand" : "text-destructive"}>
            {t.collision}
          </Label>
        )}
        {entry.kind === "assignment" && (
          <Action
            variant="outline"
            icon={entry.completed ? "rotate-ccw" : "check"}
            onPress={() => toggle(entry)}
          >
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
          <Label
            role="heading"
            display
            className="text-3xl leading-[52px] text-primary"
          >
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
          <Label strong className="text-gold">
            {t.next}
          </Label>
          {row(next, true)}
        </>
      )}
      {!plan.courses.length ? (
        <View className="gap-4 border-t-4 border-brass rounded-xl bg-secondary p-5">
          <Label display className="text-2xl leading-10">
            {t.empty}
          </Label>
          <Label>{t.intro}</Label>
          <View className="gap-3">
            <Action icon="download" onPress={importTable}>
              {t.importTable}
            </Action>
            <Action icon="plus" variant="outline" onPress={addCourse}>
              {t.add}
            </Action>
          </View>
        </View>
      ) : (
        <>
          <View className="flex-row items-center justify-between">
            <Label display className="text-2xl leading-10 text-primary">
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
          <Label display className="text-2xl leading-10 text-primary">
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
