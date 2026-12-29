import { View } from "react-native";
import { checkedOn, findCenter } from "../data/centers";
import { days, type Session } from "../data/university";
import { Label, useDisplay } from "./controls";

export function Venue({
  location,
  featured = false,
}: {
  location: string;
  featured?: boolean;
}) {
  const noteStyle = featured
    ? "text-sm text-frost"
    : "text-sm text-muted-foreground";
  const { rtl } = useDisplay();
  const center = findCenter(location);
  if (!center) {
    if (!location.includes("/")) return null;
    return (
      <Label className={noteStyle}>
        {rtl
          ? "العنوان غير متحقق منه. راجع دليل الجامعة."
          : "Address unverified. Check the SVU directory."}
      </Label>
    );
  }
  return (
    <View>
      <Label className={featured ? "text-white" : ""}>
        {rtl ? center.ar : center.en}
      </Label>
      <Label className={noteStyle}>
        {rtl ? "دليل الجامعة · آخر مراجعة" : "SVU directory · checked"}{" "}
        {checkedOn}
      </Label>
    </View>
  );
}

export function Meetings({ sessions }: { sessions: Session[] }) {
  const { rtl, locale } = useDisplay();
  const times = [...new Set(sessions.map((s) => s.day + s.start + s.end))];
  return (
    <>
      {times.map((key) => {
        const group = sessions.filter((s) => s.day + s.start + s.end === key);
        const first = group[0]!;
        const dayName = new Intl.DateTimeFormat(locale, {
          weekday: "long",
          timeZone: "UTC",
        }).format(Date.UTC(2024, 0, 7 + days.indexOf(first.day)));
        return (
          <View key={key} className="gap-1">
            <Label className="text-sm">
              {dayName} · {first.start} – {first.end}
            </Label>
            {group
              .filter((s) => s.tutor || s.contact)
              .map((s) => (
                <Label
                  className="text-sm text-muted-foreground"
                  key={JSON.stringify(s)}
                >
                  {[s.tutor, s.contact]
                    .filter(Boolean)
                    .join(rtl ? "، " : " · ")}
                </Label>
              ))}
          </View>
        );
      })}
    </>
  );
}
