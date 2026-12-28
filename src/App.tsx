import { useCallback, useEffect, useRef, useState } from "react";
import {
  Alert,
  BackHandler,
  ScrollView,
  View,
  useColorScheme,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { getLocales } from "expo-localization";
import { openDatabaseAsync, type SQLiteDatabase } from "expo-sqlite";
import { useFonts } from "expo-font";
import { IBMPlexSansArabic_400Regular } from "@expo-google-fonts/ibm-plex-sans-arabic/400Regular";
import { IBMPlexSansArabic_600SemiBold } from "@expo-google-fonts/ibm-plex-sans-arabic/600SemiBold";
import { IBMPlexSans_400Regular } from "@expo-google-fonts/ibm-plex-sans/400Regular";
import { IBMPlexSans_600SemiBold } from "@expo-google-fonts/ibm-plex-sans/600SemiBold";
import { Action, Display, IconAction, Label } from "./components/controls";
import { CourseForm, EventForm } from "./components/editors";
import { Agenda } from "./components/Agenda";
import { UniversityImport } from "./components/UniversityImport";
import { accept } from "./data/assessments";
import { copy } from "./copy";
import { colors } from "./theme";
import {
  migrate,
  addCourse,
  saveEntry,
  savePreferences,
  removeCourse,
  removeEntry,
  setSubmitted,
  loadPlan,
  type Plan,
  type Course,
  type Entry,
  type Locale,
} from "./data/planner";

const deviceLocale: Locale =
  getLocales()[0]?.languageCode === "ar" ? "ar" : "en";
type Screen = "home" | "course" | "import" | { course: Course; entry?: Entry };
type Mutation = (db: SQLiteDatabase) => Promise<{ changes: number }>;

export default function App() {
  const [fonts] = useFonts({
    Plex: IBMPlexSansArabic_400Regular,
    PlexBold: IBMPlexSansArabic_600SemiBold,
    Latin: IBMPlexSans_400Regular,
    LatinBold: IBMPlexSans_600SemiBold,
  });
  const [plan, setPlan] = useState<Plan>();
  const db = useRef<SQLiteDatabase | null>(null);
  const [error, setError] = useState(false);
  const busy = useRef(false);
  const [screen, setScreen] = useState<Screen>("home");
  const system = useColorScheme();
  const { locale, theme } = plan?.preferences ?? {
    locale: deviceLocale,
    theme: "system",
  };
  const rtl = locale === "ar",
    t = copy[locale];
  const dark = theme === "system" ? system === "dark" : theme === "dark";
  const init = useCallback(async () => {
    try {
      db.current ??= await openDatabaseAsync("planner.db");
      await migrate(db.current);
      setPlan(await loadPlan(db.current, deviceLocale));
    } catch {
      setError(true);
    }
  }, []);
  useEffect(() => {
    void init();
  }, [init]);
  useEffect(() => {
    const sub = BackHandler.addEventListener("hardwareBackPress", () => {
      if (screen === "home") return false;
      setScreen("home");
      return true;
    });
    return () => sub.remove();
  }, [screen]);
  async function commit(write: Mutation, close = false) {
    if (busy.current || !db.current) return;
    busy.current = true;
    try {
      const result = await write(db.current);
      if (!result.changes) {
        Alert.alert(t.invalid);
        return;
      }
      setPlan(await loadPlan(db.current, deviceLocale));
      if (close) setScreen("home");
    } catch {
      Alert.alert(t.invalid);
    } finally {
      busy.current = false;
    }
  }
  function confirm(item: Course | Entry) {
    Alert.alert(
      t.remove + " · " + ("name" in item ? item.name : item.title),
      t.warning,
      [
        { text: t.cancel, style: "cancel" },
        {
          text: t.remove,
          style: "destructive",
          onPress: () =>
            void commit((database) =>
              "name" in item
                ? removeCourse(database, item.id)
                : removeEntry(database, item.id),
            ),
        },
      ],
    );
  }
  const nextTheme =
    theme === "system" ? "light" : theme === "light" ? "dark" : "system";
  return (
    <SafeAreaProvider>
      <Display.Provider value={{ rtl, dark, fonts }}>
        <View
          style={[colors(dark), { direction: rtl ? "rtl" : "ltr" }]}
          className="flex-1 bg-background"
        >
          <StatusBar style={dark ? "light" : "dark"} />
          <SafeAreaView className="flex-1">
            <ScrollView
              key={typeof screen === "string" ? screen : "event"}
              keyboardShouldPersistTaps="handled"
            >
              <View className="mx-auto w-full max-w-2xl gap-4 px-5 pb-12 pt-3">
                <View className="flex-row items-center gap-1">
                  {screen !== "home" && (
                    <IconAction
                      icon={rtl ? "arrow-right" : "arrow-left"}
                      label={t.back}
                      onPress={() => setScreen("home")}
                    />
                  )}
                  <Label strong className="flex-1 text-primary">
                    SVU ITE Mate
                  </Label>
                  {plan && (
                    <>
                      <IconAction
                        icon="globe"
                        label={t.language}
                        onPress={() =>
                          void commit((d) =>
                            savePreferences(d, {
                              theme,
                              locale: rtl ? "en" : "ar",
                            }),
                          )
                        }
                      />
                      <IconAction
                        icon={
                          theme === "system"
                            ? "monitor"
                            : theme === "light"
                              ? "sun"
                              : "moon"
                        }
                        label={t.theme + " · " + t[theme]}
                        onPress={() =>
                          void commit((d) =>
                            savePreferences(d, { locale, theme: nextTheme }),
                          )
                        }
                      />
                    </>
                  )}
                </View>
                {!plan ? (
                  error ? (
                    <>
                      <Label>{t.failed}</Label>
                      <Action
                        onPress={() => {
                          setError(false);
                          void init();
                        }}
                      >
                        {t.retry}
                      </Action>
                    </>
                  ) : (
                    <Label>{t.loading}</Label>
                  )
                ) : screen === "home" ? (
                  <>
                    <Action
                      variant="outline"
                      onPress={() => setScreen("import")}
                    >
                      {rtl ? "استيراد جدول" : "Import a table"}
                    </Action>
                    <Agenda
                      plan={plan}
                      addCourse={() => setScreen("course")}
                      open={(course, entry) => setScreen({ course, entry })}
                      remove={confirm}
                      toggle={(entry) =>
                        void commit((d) =>
                          setSubmitted(d, entry.id, !entry.completed),
                        )
                      }
                    />
                  </>
                ) : screen === "import" ? (
                  <UniversityImport
                    plan={plan}
                    save={(rows) => void commit((d) => accept(d, rows), true)}
                  />
                ) : screen === "course" ? (
                  <CourseForm
                    initialTerm={plan.courses[0]?.term ?? ""}
                    save={(course) =>
                      void commit((d) => addCourse(d, course), true)
                    }
                  />
                ) : (
                  <EventForm
                    {...screen}
                    save={(entry) =>
                      void commit((d) => saveEntry(d, entry), true)
                    }
                  />
                )}
              </View>
            </ScrollView>
          </SafeAreaView>
        </View>
      </Display.Provider>
    </SafeAreaProvider>
  );
}
