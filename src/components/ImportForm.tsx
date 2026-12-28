import { useState } from "react";
import { View } from "react-native";
import { Action, Field, Label, useDisplay } from "./controls";
import { preview, type Candidate } from "../data/assessments";
import type { Plan } from "../data/planner";

export function ImportForm({
  plan,
  save,
}: {
  plan: Plan;
  save: (rows: Candidate[]) => void;
}) {
  const { rtl } = useDisplay();
  const [text, setText] = useState("");
  const [batch, setBatch] = useState<ReturnType<typeof preview>>();
  const [zone, setZone] = useState("");
  const [error, setError] = useState(false);
  const [chosen, setChosen] = useState<Candidate[]>([]);
  function inspect() {
    try {
      setBatch(preview(text, plan, zone, Date.now()));
      setText("");
      setError(false);
    } catch {
      setError(true);
    }
  }
  return (
    <>
      <Label strong className="text-2xl leading-10">
        {rtl ? "استيراد الامتحانات" : "Import exams"}
      </Label>
      {!batch ? (
        <>
          <Label>
            {rtl
              ? "الصق جدول التقييمات من سطر العناوين فقط. نعرض امتحانات ITE القادمة بحالة Checking. لن نحفظ العلامات أو نخمّن المركز."
              : "Paste the assessment table starting with its headings. Only upcoming ITE finals marked Checking are eligible. No grades or inferred centers are saved."}
          </Label>
          <Field
            label="Assessment"
            multiline
            autoComplete="off"
            importantForAutofill="no"
            className="min-h-32"
            textAlign="left"
            value={text}
            onChangeText={setText}
          />
          <Label>
            {rtl
              ? "اختر توقيت الجدول بعد التحقق من إعلان الجامعة"
              : "Confirm the timetable zone against the university notice"}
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
          {error && (
            <Label className="text-destructive">
              {rtl
                ? "تعذّر قراءة الجدول. تحقق من الأعمدة."
                : "Could not read the table. Check the headers."}
            </Label>
          )}
          <Action disabled={!zone || !text.trim()} onPress={inspect}>
            {rtl ? "معاينة" : "Preview"}
          </Action>
        </>
      ) : (
        <>
          <Label>
            {(rtl ? "صفوف مؤرشفة مستبعدة" : "Archived rows excluded") +
              " · " +
              batch.archived}
          </Label>
          <Label>
            {(rtl ? "صفوف متجاهلة أو غير صالحة" : "Skipped or invalid rows") +
              " · " +
              batch.skipped}
          </Label>
          <Label>
            {rtl
              ? "تُضاف المقررات غير المسجلة برموزها. راجع كل موعد قبل الحفظ."
              : "New courses will use their code as the name. Review each date before saving."}
          </Label>
          {batch.candidates.map((row) => (
            <View
              className="gap-2 border-t border-border pt-3"
              key={row.term + row.code}
            >
              <Label strong>
                {row.code} · {row.term}
              </Label>
              <Label>
                {row.start.replace("T", " ")} – {row.end.replace("T", " ")} ·{" "}
                {row.zone}
              </Label>
              {row.reason === "ready" ? (
                <Action
                  accessibilityState={{ selected: chosen.includes(row) }}
                  variant={chosen.includes(row) ? "secondary" : "outline"}
                  onPress={() =>
                    setChosen(
                      chosen.includes(row)
                        ? chosen.filter((c) => c !== row)
                        : [...chosen, row],
                    )
                  }
                >
                  {chosen.includes(row)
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
                      ? "تعارض في الموعد. راجعه يدوياً."
                      : "Conflicting exam. Review manually."}
                </Label>
              )}
            </View>
          ))}
          <Action disabled={!chosen.length} onPress={() => save(chosen)}>
            {(rtl ? "حفظ المحدّد" : "Save selection") + " · " + chosen.length}
          </Action>
        </>
      )}
    </>
  );
}
