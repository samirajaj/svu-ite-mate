import { useState } from "react";
import { View } from "react-native";
import Feather from "@expo/vector-icons/Feather";
import { Action, IconAction, Label, Field, useDisplay } from "./controls";
import { Button } from "./ui/button";
import { ChoiceField, type Choice } from "./ChoiceField";
import { Meetings, Venue } from "./UniversityDetails";
import { preview, previewTimetable, type Selection } from "../data/assessments";
import { classes } from "../data/university";
import type { Plan } from "../data/planner";

type Report = "My Classes" | "Exam Time Table" | "Assessment";

function reports(rtl: boolean): Choice<Report>[] {
  return [
    {
      value: "My Classes",
      label: "My Classes",
      icon: "book-open",
      description: rtl
        ? "مقرراتك وشُعبك ومواعيد المحاضرات كما وردت في الجدول."
        : "Courses, sections and weekly times as listed in the report.",
    },
    {
      value: "Exam Time Table",
      label: "Exam Time Table",
      icon: "calendar",
      description: rtl
        ? "مواعيد الامتحانات ومراكز النفاذ."
        : "Exam dates, times and telecenters.",
    },
    {
      value: "Assessment",
      label: "Assessment",
      icon: "clipboard",
      description: rtl
        ? "الامتحانات النهائية القادمة بحالة Checking فقط."
        : "Upcoming final exams with Checking status only.",
    },
  ];
}

type Batch = { candidates: Selection[]; archived: number; skipped: number };

function RecordSummary({
  row,
  reviewedAt,
}: {
  row: Selection;
  reviewedAt: number;
}) {
  const { rtl } = useDisplay();
  if (row.type === "class")
    return (
      <>
        <Label strong>{row.name}</Label>
        <Label>{row.section}</Label>
        <Meetings sessions={row.sessions} />
      </>
    );
  return (
    <>
      {row.section && <Label>{row.section}</Label>}
      <Label>
        {row.start.replace("T", " ")} – {row.end.replace("T", " ")} · {row.zone}
      </Label>
      {row.location !== "" && (
        <>
          <Label>{row.location}</Label>
          <Venue location={row.location} />
        </>
      )}
      {row.fillVenue && (
        <Label>
          {rtl ? "إضافة المركز إلى موعد محفوظ" : "Add venue to saved exam"}
        </Label>
      )}
      {row.time < reviewedAt && (
        <Label>{rtl ? "موعد سابق" : "Past date"}</Label>
      )}
    </>
  );
}

export function UniversityImport({
  plan,
  save,
}: {
  plan: Plan;
  save: (rows: Selection[]) => void;
}) {
  const { rtl, t, ink } = useDisplay();
  const [report, setReport] = useState<Report>("My Classes");
  const [text, setText] = useState("");
  const [zone, setZone] = useState("");
  const [tutors, setTutors] = useState(false);
  const [batch, setBatch] = useState<Batch>();
  const [error, setError] = useState(false);
  const [reviewedAt, setReviewedAt] = useState(0);
  const [selected, setSelected] = useState<Selection[]>([]);
  function inspect() {
    try {
      const now = Date.now();
      const data =
        report === "My Classes"
          ? classes(text, plan, tutors)
          : report === "Exam Time Table"
            ? previewTimetable(text, plan, zone)
            : preview(text, plan, zone, now);
      setReviewedAt(now);
      setBatch({
        candidates: data.candidates,
        archived: data.archived,
        skipped: data.skipped,
      });
      setError(false);
      setText("");
    } catch {
      setError(true);
    }
  }
  if (!batch)
    return (
      <>
        <Label
          role="heading"
          display
          className="text-3xl leading-[52px] text-primary"
        >
          {t.importTable}
        </Label>
        <ChoiceField
          label={rtl ? "نوع التقرير" : "Report type"}
          value={report}
          options={reports(rtl)}
          onChange={(next) => {
            setReport(next);
            setError(false);
            setTutors(false);
            setZone("");
          }}
        />
        <View className="gap-2">
          <Field
            label={rtl ? "نص الجدول" : "Table contents"}
            multiline
            autoComplete="off"
            importantForAutofill="no"
            className="h-36 rounded-xl bg-secondary/40 px-3 py-3"
            textAlignVertical="top"
            textAlign="left"
            value={text}
            onChangeText={(value) => {
              setText(value);
              setError(false);
            }}
          />
          <Label className="text-sm leading-6 text-muted-foreground">
            {rtl
              ? "ابدأ بعناوين الأعمدة واترك بيانات الحساب خارج الجدول. تتم المعالجة على هاتفك."
              : "Start with the column headings and leave out account details. Processing stays on your phone."}
          </Label>
        </View>
        {report === "My Classes" ? (
          <Button
            variant="ghost"
            className="justify-start px-0"
            role="checkbox"
            accessibilityState={{ checked: tutors }}
            accessibilityLabel={
              rtl ? "تضمين بيانات المدرّسين" : "Include instructor details"
            }
            onPress={() => setTutors(!tutors)}
          >
            <Feather
              name={tutors ? "check-square" : "square"}
              size={21}
              color={ink}
              accessible={false}
            />
            <Label className="flex-1 text-base">
              {rtl
                ? "حفظ أسماء المدرّسين وبيانات التواصل"
                : "Save instructor names and contacts"}
            </Label>
          </Button>
        ) : (
          <>
            {report === "Assessment" && (
              <Label>
                {rtl
                  ? "تُعرض الامتحانات القادمة بحالة Checking فقط. لا تُحفظ العلامات."
                  : "Only upcoming Checking finals are eligible. Grades are not saved."}
              </Label>
            )}
            <View role="radiogroup" className="gap-1">
              <Label strong>
                {rtl
                  ? "اختر التوقيت الوارد في إعلان الجامعة"
                  : "Select the time zone in your university notice"}
              </Label>
              {[
                ...new Set([
                  "Asia/Damascus",
                  Intl.DateTimeFormat().resolvedOptions().timeZone,
                ]),
              ].map((z) => (
                <Button
                  key={z}
                  role="radio"
                  variant="ghost"
                  className="justify-start px-0"
                  accessibilityLabel={z}
                  accessibilityState={{ checked: zone === z }}
                  onPress={() => setZone(z)}
                >
                  <Feather
                    name={zone === z ? "check-circle" : "circle"}
                    size={20}
                    color={ink}
                    accessible={false}
                  />
                  <Label className="shrink text-base" strong={zone === z}>
                    {z}
                  </Label>
                </Button>
              ))}
            </View>
          </>
        )}
        {error && (
          <Label className="text-destructive">
            {rtl
              ? "تحقق من نوع التقرير وعناوين الجدول."
              : "Check the report type and column headings."}
          </Label>
        )}
        <Action
          icon="eye"
          disabled={!text.trim() || (report !== "My Classes" && !zone)}
          onPress={inspect}
        >
          {rtl ? "معاينة" : "Preview"}
        </Action>
      </>
    );
  return (
    <>
      <Label strong className="text-xl">
        {report}
      </Label>
      <Label>
        {rtl
          ? "حدّد السجلات التي ترغب بحفظها. راجع المواعيد والمراكز مع الجامعة."
          : "Select records to save. Verify times and venues with the university."}
      </Label>
      {report !== "My Classes" && (
        <Label>
          {rtl
            ? "يُستخدم الرمز اسماً مؤقتاً للمقرر الجديد."
            : "New courses use the code as a temporary name."}
        </Label>
      )}
      <Label>
        {rtl ? "مستبعد أو غير صالح" : "Skipped or invalid"} ·{" "}
        {batch.skipped + batch.archived}
      </Label>
      {batch.candidates.map((row) => {
        const checked = selected.includes(row);
        const name = row.code + " · " + row.term;
        return (
          <View
            key={row.term + "/" + row.code}
            className="gap-1 border-t border-border pt-2"
          >
            <View className="flex-row items-center gap-2">
              <Label strong className="flex-1 text-primary">
                {name}
              </Label>
              {row.reason === "ready" && (
                <IconAction
                  icon={checked ? "check-square" : "square"}
                  role="checkbox"
                  accessibilityState={{ checked }}
                  label={(rtl ? "تحديد السجل" : "Select record") + " · " + name}
                  onPress={() =>
                    setSelected((rows) =>
                      rows.includes(row)
                        ? rows.filter((item) => item !== row)
                        : [...rows, row],
                    )
                  }
                />
              )}
            </View>
            <RecordSummary row={row} reviewedAt={reviewedAt} />
            {row.reason !== "ready" && (
              <Label>
                {row.reason === "existing"
                  ? rtl
                    ? "موجود مسبقاً"
                    : "Already saved"
                  : rtl
                    ? "تعارض يحتاج مراجعة يدوية"
                    : "Conflict requires manual review"}
              </Label>
            )}
          </View>
        );
      })}
      <View className="flex-row items-center gap-2">
        <Action
          className="flex-1"
          icon="check"
          disabled={!selected.length}
          onPress={() => save(selected)}
        >
          {(rtl ? "حفظ المحدد" : "Save selection") + " · " + selected.length}
        </Action>
        <IconAction
          icon="refresh-cw"
          label={rtl ? "معاينة جدول آخر" : "Review another table"}
          onPress={() => {
            setBatch(undefined);
            setSelected([]);
            setTutors(false);
            setZone("");
          }}
        />
      </View>
    </>
  );
}
