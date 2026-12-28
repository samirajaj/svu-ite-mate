# Student systems and authorized import options

Reviewed 2026-12-28. See [U1–U5 and term notices](sources.md). No signed-in pages or private records were accessed. Prioritize a student-initiated copy of their own permitted records into an offline preview. Keep manual entry available at every step.

## Interface inventory

The following observations come from public guides. Column names and example terms in an older guide are clues for research. They cannot establish today's account layout, access rights or API.

| University view | What is actually visible in public evidence | Safe next step |
| --- | --- | --- |
| Studies Profile | U2 p. 6 shows terms, courses, sections, multiple grade columns and status codes R, P, F, D, W, I for registered, passed, failed, dropped, withdrawn and incomplete. | Confirm each current heading and legend. Keep attempts distinct and preserve unknown statuses. Ignore unrelated profile fields. |
| Year Calendar | U2 p. 7 describes annual events. T1 gives approximate weeks by program group. | Use for context only. A week is insufficient for a personal notification. |
| Select Classes and My Classes | U2 pp. 7–8 shows selection by program and course, section options, tutor, schedule and capacity. T1 distinguishes class selection from registration. | Confirm the actual joined section. Never infer selection from a list of available options. |
| Course & Tutors | U2 p. 8 labels the report “Courses and Tutors” and shows course, class, tutor and term. Multiple sections may refer to one course. | Use as a lookup hint. Avoid copying staff lists or treating every row as registration. |
| Lecture Time Table | U2 pp. 9–10 shows a day and half-hour grid. U4 classroom pp. 7–10 distinguishes recorded sessions and availability. | Text copying can lose colored cells. Require manual day, time, zone and recurrence when the grid is ambiguous. Never ingest authenticated recording URLs. |
| Examination Time Table | U2 p. 11 shows Course, Class, Date, Start, End, Duration and TELECENTER_NAME. T3 confirms the current lookup by term and program. | Strongest initial candidate. Request a recent sanitized row before fixing a parser. Allow free-form center text and a missing end time. |
| Exam Result | U2 p. 12 shows filters, publication status, scores, remarks and print functionality. | A printed report can contain other people's information. Accept only an isolated student's own row. Keep component scores distinct from final outcomes. |
| Student Current Average | No current field layout, formula or authorized export established. | Request headings and a fabricated example. Treat any entered value as a reported snapshot, independent of computed estimates. |
| LMS assignments and grades | U3 pp. 3–5 shows course events, opening and due times, submission state, grading status and remaining time. | Confirm deadline vs cutoff, grade maximum and time zone. Submission does not imply a published mark. No LMS write actions. |

## What can be tried and when

| Method | Decision and reason |
| --- | --- |
| Manual registration and events | Baseline. Needs no integration or university permissions. Keep user-entered fields editable and clearly labeled. |
| Explicit paste of plain text or TSV | First research target after a sanitized sample. Use an explicit paste action. No background clipboard reads. Prefer a header-based adapter and require preview. |
| User-selected CSV or local calendar file | Next candidate after an export is demonstrated. Require known encoding, quoting and headers. Calendar imports need UID, recurrence, zone and modification semantics. Handle all-day events separately. |
| HTML tables and spreadsheets | Defer until plain text fails on real examples. Parse inert data, ignore scripts, formulas, resources and links, and apply input limits. Never render imported markup or execute formulas. |
| PDF or on-device OCR | Defer. Revisions can be attachments (T4), but tables may include third parties, split RTL dates or unreliable character recognition. Request synthetic layouts and measure field accuracy first. No cloud OCR. |
| SVUIS or other official API | No documented public authorization for this use was found in the reviewed sources. This is an evidence gap. Require university documentation, scopes, permitted storage, owner approval and revocation handling before a proposal. |
| Moodle integrations | [Moodle calendar export](https://docs.moodle.org/en/Using_Calendar) and [web services](https://docs.moodle.org/en/Using_web_services) are platform capabilities. SVU enablement, permissions and data completeness remain unknown. Treat subscription URLs as secrets. Prefer a local file over any live feed. |

No embedded university sign-in, automated login, OTP handling, session replay, background scraping, private endpoint discovery or student-data server is part of this proposal.

## Proposed import transaction

1. **Parse** a bounded, student-selected input in memory. Reject unsupported schemas and show the row and reason. Skip identifying columns and avoid logging source text.
2. **Normalize** whitespace, Arabic and Latin digits, separators and presentation direction in comparison fields. Preserve original academic cells separately. Keep codes and leading zeros as text.
3. **Validate** dates with an explicit year, valid ranges, time basis, score scale and duration. Ask about ambiguous day/month order. Never infer the calendar year from the semester. A date without a known zone cannot schedule an alarm.
4. **Match** the selected program, term, course, registration and event. Require exact documented aliases. List uncertain matches for the student, including unresolved center descriptions.
5. **Detect** duplicates both within the batch and against local records. Prefer a reliable source identifier. Otherwise compare normalized academic fields within an attempt. A changed time or venue is a potential revision, not proof of a new exam. Preserve multiple sittings and never erase a record just because it is missing from an import.
6. **Preview** new, unchanged, uncertain, conflicting and invalid rows with the old and proposed values. Do not preselect destructive changes. Leave the original state untouched on cancel.
7. **Confirm** the student's chosen operations. Bind confirmation to the previewed data and local revision. Recalculate the preview if data changed meanwhile.
8. **Persist** accepted changes and pending reminder updates in one local transaction. Protect edits, notes and manual overrides. A failed write must roll back the batch. Discard the temporary input.
9. **Reconcile** calculations and reminders after commit using stable event IDs. A scheduler failure leaves a visible pending state and a retry that cannot duplicate alarms.

### Synthetic acceptance examples

Use invented codes in fixtures. The following exercise the workflow independently of the eventual SVU parser.

| Input or action | Required outcome |
| --- | --- |
| Term F25, course TEST101, class X1, 2026-12-30, 10:00–11:15, center DEMO, explicit Asia/Damascus | One pending exam in preview. No saved change until confirmation. Retain the explicit year. |
| Same record twice, then replay with Arabic digits | One exam after confirmation. No additional reminder or attempt on replay. |
| Same sitting now at 11:00, plus an existing personal note | Show both times, require a decision, retain the note and replace obsolete reminders only after confirmation. |
| Second sitting in a distinct term, nearby exams, adjacent intervals, and unknown end time | Separate attempt across terms. Flag proven overlap only for intersecting half-open intervals. Show a separate configurable proximity warning and incomplete-time warning. |
| Ambiguous 03/04 with no year, unknown time zone or conflicting duration | Keep unresolved. No fabricated date, countdown or alarm. |
| Grade cells blank, unpublished and 0 | Preserve all three states. No unearned zero. |
| Cancel, stale preview, interrupted save or denied notifications | No partial academic changes. If scheduling alone fails, committed records remain usable. |

## Sample request

Please provide **only the original header and one or two invented rows** for Exam Time Table and My Classes first. Follow with Studies Profile, Exam Result, Student Current Average, Lecture Time Table and LMS assignment or grade examples when practical. Retain the original delimiter, date spelling, time format, field order and any time-zone note.

Replace names, identifiers, contacts, actual marks, class memberships and real schedules with fictional values. Omit credentials, OTPs, cookies, QR codes, private links, calendar subscription URLs, attachments and everyone else's records. For a visual grid, a sketch of headings with one fictional entry is enough. Never post personal documents in a public issue.
