import { useState } from "react";
import { View } from "react-native";
import { DateTimePickerAndroid } from "@react-native-community/datetimepicker";
import { Action, Field, Label, useDisplay } from "./controls";
import type { Course, Entry } from "../data/planner";

export function CourseForm({
  initialTerm,
  save,
}: {
  initialTerm: string;
  save: (c: Omit<Course, "id">) => void;
}) {
  const { t } = useDisplay();
  const [term, setTerm] = useState(initialTerm);
  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  return (
    <>
      <Label
        display
        role="heading"
        className="text-2xl leading-[46px] text-primary"
      >
        {t.add}
      </Label>
      <Field
        label={t.term}
        maxLength={24}
        autoCapitalize="characters"
        value={term}
        onChangeText={setTerm}
      />
      <Field
        label={t.code}
        maxLength={24}
        autoCapitalize="characters"
        value={code}
        onChangeText={setCode}
      />
      <Field
        label={t.name}
        maxLength={100}
        value={name}
        onChangeText={setName}
      />
      <Action
        icon="check"
        disabled={!name.trim() || !code.trim() || !term.trim()}
        onPress={() => save({ term, code, name })}
      >
        {t.save}
      </Action>
    </>
  );
}

export function EventForm({
  course,
  entry,
  save,
}: {
  course: Course;
  entry?: Entry;
  save: (e: Omit<Entry, "id" | "completed"> & { id?: number }) => void;
}) {
  const { locale, t } = useDisplay();
  const [kind, setKind] = useState<Entry["kind"]>(entry?.kind ?? "exam");
  const [title, setTitle] = useState(entry?.title ?? "");
  const [location, setLocation] = useState(entry?.location ?? "");
  const [date, setDate] = useState(
    () =>
      new Date(
        entry?.time ?? Math.ceil((Date.now() + 3600000) / 60000) * 60000,
      ),
  );
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  function pick(mode: "date" | "time") {
    DateTimePickerAndroid.open({
      value: date,
      mode,
      is24Hour: true,
      onValueChange: (_, picked) => {
        const next = new Date(date);
        if (mode === "date")
          next.setFullYear(
            picked.getFullYear(),
            picked.getMonth(),
            picked.getDate(),
          );
        else next.setHours(picked.getHours(), picked.getMinutes(), 0, 0);
        setDate(next);
      },
    });
  }
  return (
    <>
      <Label
        display
        role="heading"
        className="text-2xl leading-[46px] text-primary"
      >
        {course.name}
      </Label>
      <Label>
        {course.term} · {course.code}
      </Label>
      {entry ? (
        <Label>{t[kind]}</Label>
      ) : (
        <View className="flex-row flex-wrap gap-2">
          {(["exam", "assignment", "lecture"] as const).map((value) => (
            <Action
              key={value}
              variant={value === kind ? "default" : "outline"}
              accessibilityState={{ selected: value === kind }}
              onPress={() => setKind(value)}
            >
              {t[value]}
            </Action>
          ))}
        </View>
      )}
      <Field
        label={t.title}
        value={title}
        onChangeText={setTitle}
        maxLength={100}
      />
      <Field
        label={t.place}
        value={location}
        onChangeText={setLocation}
        maxLength={140}
      />
      <Label>
        {t.zone} · {zone}
      </Label>
      <Action icon="calendar" variant="outline" onPress={() => pick("date")}>
        {t.date +
          " · " +
          date.toLocaleDateString(locale, { dateStyle: "full" })}
      </Action>
      <Action icon="clock" variant="outline" onPress={() => pick("time")}>
        {t.time +
          " · " +
          date.toLocaleTimeString(locale, {
            timeStyle: "short",
            hour12: false,
          })}
      </Action>
      <Action
        icon="check"
        disabled={!title.trim()}
        onPress={() =>
          save({
            id: entry?.id,
            courseId: course.id,
            kind,
            title,
            location,
            time: date.getTime(),
            endTime: entry?.endTime
              ? date.getTime() + entry.endTime - entry.time
              : null,
            zone: entry && entry.time === date.getTime() ? entry.zone : zone,
          })
        }
      >
        {t.save}
      </Action>
    </>
  );
}
