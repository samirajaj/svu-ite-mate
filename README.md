# SVU ITE Mate

[![Quality](https://github.com/samirajaj/svu-ite-mate/actions/workflows/quality.yml/badge.svg)](https://github.com/samirajaj/svu-ite-mate/actions/workflows/quality.yml)
[![Android smoke test](https://github.com/samirajaj/svu-ite-mate/actions/workflows/android-smoke.yml/badge.svg)](https://github.com/samirajaj/svu-ite-mate/actions/workflows/android-smoke.yml)
[![License](https://img.shields.io/badge/license-MIT-005a82)](LICENSE)

An offline-first Android companion for Information Technology Engineering students at the Syrian Virtual University. Keep courses, deadlines and exam times together without a university login or cloud account.

Independent open-source project by Samir Ajaj. No affiliation with or endorsement by the university.

[Website](https://svu-ite-mate.vercel.app) · [Download the latest Android APK](https://github.com/samirajaj/svu-ite-mate/releases/latest/download/SVU-ITE-Mate.apk) · [@samirajaj](https://github.com/samirajaj)

## Install on Android

Download **SVU-ITE-Mate.apk** from the [latest release](https://github.com/samirajaj/svu-ite-mate/releases/latest). Compare its SHA-256 digest with the checksum attached to that release. Install future versions over the current installation to preserve your records. Uninstalling clears local records. Keep copies of your original timetables.

The [signed Android 15 test](https://github.com/samirajaj/svu-ite-mate/actions/runs/52499730543) covers a clean offline installation and an upgrade from a signed test build. See [verification](docs/verification.md) for the signing certificate and physical device limitations.

## App screens

| Schedule                                                  | Event editor                                                 | Report picker                                          |
| --------------------------------------------------------- | ------------------------------------------------------------ | ------------------------------------------------------ |
| ![Upcoming exam in Arabic](docs/screens/schedule-ar.png)  | ![Lecture selected in Arabic](docs/screens/event-ar.png)     | ![Arabic report options](docs/screens/reports-ar.png)  |
| ![Upcoming exam in English](docs/screens/schedule-en.png) | ![Assignment selected in English](docs/screens/event-en.png) | ![English report options](docs/screens/reports-en.png) |

View the import form in [Arabic](docs/screens/import-ar.png) or [English](docs/screens/import-en.png).

Captured with fictional records on a clean Android 15 emulator. The [offline test run](https://github.com/samirajaj/svu-ite-mate/actions/runs/52475174968) exercised report selection, explicit time zone choice, event creation and persistence after restarting in Arabic. The [verification guide](docs/verification.md) lists checks that still require a physical device.

## Features

| Task            | Supported behavior                                                                                                                                     |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Organize a term | Enter a course code and name once per term. Repeated courses in other terms stay separate.                                                             |
| Plan dates      | Add exams, assignment deadlines and lectures. See the next event, local countdown and overlapping dates. Edit or delete a date, and track submissions. |
| Import classes  | Review sections and weekly session times from My Classes. Instructor details are optional and excluded by default.                                     |
| Import exams    | Paste an Assessment or Exam Time Table report, confirm the source time zone and select individual exams. Fill an empty venue on a matching exam.       |
| Check a venue   | View cached addresses for three directory entries. Confirm your assignment with the university.                                                        |
| Personalize     | Switch between Arabic and English and choose system, light or dark appearance. Keep preferences and records in SQLite.                                 |

Backups, reminders, verified grade calculations, a complete center directory and university integrations are pending. Confirm every official date and result with SVU.

## Run locally

Use Node.js 26.13.0, npm and the Android SDK with a compatible JDK. Have an emulator running or a developer device connected. The Expo development build uses Metro.

```sh
npm ci
npm run android
```

The local preview package is `me.samirajaj.svuitemate.preview`. No university credentials or project server are required. Try the [three fictional tables](docs/database.md) in any order. Select **Import a table**, choose the report and paste the matching block. Review the candidates before saving.

## Verify a change

```sh
npm run check
npx expo install --check
npm audit --omit=dev
npm run build:android
```

The checks run Prettier, ESLint, strict TypeScript and Node tests with SQLite. The final command exports a production JavaScript bundle and assets. GitHub Actions additionally runs native Android assembly. See [device and release checks](docs/verification.md) for the release process and coverage.

## Engineering

React Native and Expo provide the Android runtime. React Native Reusables and NativeWind provide the interface primitives. [Architecture](docs/adr/001-android-pilot.md) · [Academic research](docs/discovery/sources.md) · [Roadmap](docs/discovery/product.md) · [Visual identity](docs/visual-identity.md) · [Changelog](CHANGELOG.md) · [Public website repository](https://github.com/samirajaj/svu-ite-mate-web)

[Contributing](CONTRIBUTING.md) · [Support](SUPPORT.md) · [Security](SECURITY.md) · [MIT license](LICENSE)
