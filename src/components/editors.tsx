import { useState } from "react";
import { ToastAndroid, View, useWindowDimensions } from "react-native";
import Feather from "@expo/vector-icons/Feather";
import { ChoiceField, type Choice } from "./ChoiceField";
import { Detail } from "./Identity";
import { Button } from "./ui/button";
import { cn } from "../lib/utils";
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

function EventKind({
  value,
  onChange,
}: {
  value: Entry["kind"];
  onChange: (value: Entry["kind"]) => void;
}) {
  const { t, rtl, ink } = useDisplay();
  const { width, fontScale } = useWindowDimensions();
  const label = rtl ? "نوع الموعد" : "Event type";
  const options: Choice<Entry["kind"]>[] = [
    { value: "exam", label: t.exam, icon: "file-text" },
    { value: "assignment", label: t.assignment, icon: "check-square" },
    { value: "lecture", label: t.lecture, icon: "book-open" },
  ];

  // Reserve room for each label at the user's preferred text size.
  const column = (Math.min(width, 672) - 40) / options.length;
  if (column < 92 * fontScale) {
    return (
      <ChoiceField
        options={options}
        label={label}
        value={value}
        onChange={onChange}
      />
    );
  }

  return (
    <View role="radiogroup" accessibilityLabel={label} className="flex-row">
      {options.map((option) => {
        const checked = option.value === value;
        return (
          <Button
            key={option.value}
            role="radio"
            variant="ghost"
            className={cn(
              "flex-1 gap-1 rounded-none px-0 py-2",
              column < 116 * fontScale && "flex-col",
              checked ? "border-b-2 border-primary" : "border-b border-border",
            )}
            accessibilityLabel={option.label}
            accessibilityState={{ checked }}
            onPress={() => onChange(option.value)}
          >
            <Feather
              name={option.icon}
              size={19}
              color={ink}
              accessible={false}
            />
            <Label
              strong={checked}
              className={cn(
                "text-center text-base",
                checked ? "text-primary" : "text-muted-foreground",
              )}
            >
              {option.label}
            </Label>
          </Button>
        );
      })}
    </View>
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
  const shortDate = date.toLocaleDateString(locale, { dateStyle: "medium" });
  const fullDate = date.toLocaleDateString(locale, { dateStyle: "full" });
  const time = date.toLocaleTimeString(locale, {
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  });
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
        <EventKind value={kind} onChange={setKind} />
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
      <View className="gap-2">
        <View className="flex-row flex-wrap gap-2">
          <Action
            icon="calendar"
            variant="outline"
            className="grow basis-44 px-3"
            accessibilityLabel={t.date + " · " + fullDate}
            onLongPress={() =>
              ToastAndroid.show(t.date + " · " + fullDate, ToastAndroid.SHORT)
            }
            onPress={() => pick("date")}
          >
            {shortDate}
          </Action>
          <Action
            icon="clock"
            variant="outline"
            className="grow basis-28 px-3"
            accessibilityLabel={t.time + " · " + time}
            onLongPress={() => ToastAndroid.show(t.time, ToastAndroid.SHORT)}
            onPress={() => pick("time")}
          >
            {time}
          </Action>
        </View>
        <Detail icon="globe">{t.zone + " · " + zone}</Detail>
      </View>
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
