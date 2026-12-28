import { useState } from "react";
import { View } from "react-native";
import { Action, Label, Field, useDisplay } from "./controls";
import { Meetings, Venue } from "./UniversityDetails";
import { preview, previewTimetable, type Selection } from "../data/assessments";
import { classes } from "../data/university";
import type { Plan } from "../data/planner";

const reports = ["My Classes", "Exam Time Table", "Assessment"] as const;
type Report = (typeof reports)[number];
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
  const { rtl } = useDisplay();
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
        <Label strong className="text-2xl leading-10">
          {rtl ? "استيراد جدول" : "Import a table"}
        </Label>
        <View className="flex-row flex-wrap gap-2">
          {reports.map((value) => (
            <Action
              key={value}
              variant={report === value ? "secondary" : "outline"}
              accessibilityState={{ selected: report === value }}
              onPress={() => {
                setReport(value);
                setError(false);
                setTutors(false);
                setZone("");
              }}
            >
              {value}
            </Action>
          ))}
        </View>
        <Label>
          {rtl
            ? "انسخ الجدول من عناوين الأعمدة فقط، دون بيانات الحساب. تتم المعالجة على هاتفك."
            : "Paste the table starting at the column headings. Exclude all account details. Processing stays on your phone."}
        </Label>
        <Field
          label={report}
          multiline
          autoComplete="off"
          importantForAutofill="no"
          className="h-40"
          textAlignVertical="top"
          textAlign="left"
          value={text}
          onChangeText={setText}
        />
        {report === "My Classes" ? (
          <>
            <Label>
              {rtl
                ? "تُحفظ الشعبة وأوقات الجلسات دون إنشاء مواعيد متكررة. بيانات المدرّسين اختيارية."
                : "Save class and session times without generating dated events. Instructor details are optional."}
            </Label>
            <Action
              variant={tutors ? "secondary" : "outline"}
              accessibilityState={{ selected: tutors }}
              onPress={() => setTutors(!tutors)}
            >
              {tutors
                ? rtl
                  ? "استبعاد بيانات المدرّسين"
                  : "Exclude instructor details"
                : rtl
                  ? "تضمين الأسماء وحسابات المدرّسين"
                  : "Include instructor names and contacts"}
            </Action>
          </>
        ) : (
          <>
            {report === "Assessment" && (
              <Label>
                {rtl
                  ? "تُعرض الامتحانات القادمة بحالة Checking فقط. لا تُحفظ العلامات."
                  : "Only upcoming Checking finals are eligible. Grades are not saved."}
              </Label>
            )}
            <Label>
              {rtl
                ? "تحقّق من توقيت الجدول في إعلان الجامعة ثم اختره"
                : "Check the time basis in the university notice before choosing"}
            </Label>
            {[
              ...new Set([
                "Asia/Damascus",
                Intl.DateTimeFormat().resolvedOptions().timeZone,
              ]),
            ].map((z) => (
              <Action
                key={z}
                variant={zone === z ? "secondary" : "outline"}
                accessibilityState={{ selected: zone === z }}
                onPress={() => setZone(z)}
              >
                {z}
              </Action>
            ))}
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
      {batch.candidates.map((row) => (
        <View
          key={row.term + "/" + row.code}
          className="gap-2 border-t border-border pt-4"
        >
          <Label strong>
            {row.code} · {row.term}
          </Label>
          <RecordSummary row={row} reviewedAt={reviewedAt} />
          {row.reason === "ready" ? (
            <Action
              accessibilityState={{ selected: selected.includes(row) }}
              variant={selected.includes(row) ? "secondary" : "outline"}
              onPress={() =>
                setSelected(
                  selected.includes(row)
                    ? selected.filter((r) => r !== row)
                    : [...selected, row],
                )
              }
            >
              {selected.includes(row)
                ? rtl
                  ? "إلغاء التحديد"
                  : "Deselect"
                : rtl
                  ? "تحديد"
                  : "Select"}
            </Action>
          ) : (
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
      ))}
      <Action disabled={!selected.length} onPress={() => save(selected)}>
        {(rtl ? "حفظ المحدد" : "Save selection") + " · " + selected.length}
      </Action>
      <Action
        variant="outline"
        onPress={() => {
          setBatch(undefined);
          setSelected([]);
          setTutors(false);
          setZone("");
        }}
      >
        {rtl ? "معاينة جدول آخر" : "Review another table"}
      </Action>
    </>
  );
}
