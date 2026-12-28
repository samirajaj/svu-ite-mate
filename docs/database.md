# Local storage and import boundary

The Android preview uses Expo SQLite in app-private storage. [The repository functions](../src/data/planner.ts) use bound values, foreign keys, WAL and transactional migrations. The student can remove individual dates or a course with its linked dates after confirmation. Removing this preview or clearing app storage can lose records. No user backup or restore is available yet.

| Version | Behavior                                                                                                                                                              |
| ------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1       | Registrations are unique within a term by normalized course code. Events belong to a registration. A preferences row tracks language and appearance.                  |
| 2       | A nullable end timestamp preserves existing rows without guessing a duration. Imported exams can now be checked for partial overlap. Adjacent intervals are distinct. |

Event times are Unix milliseconds with an explicit IANA source zone. The editor displays phone time and retains the original zone for an unchanged time. Moving an imported appointment preserves its duration. A manual event has no known end. Newer schemas are rejected without resetting the database.

## Supported paste format

The preview accepts tab-separated assessment rows beginning with the header below. Paste through the explicit import screen. This example is fictional.

```text
#	alert	Assessment	Start Time	End Time	Status	Action
1		ITE_DEMO901_C2_C4_F81_final_2082-03-17_Region	2082-03-17 10:30:00	2082-03-17 11:45:00	Checking
```

The format is based on an owner-described assessment table reviewed on 2026-12-28. No private rows are included. The term precedes the assessment type. Multiple section tokens, including prefixed section identifiers, may appear. A geographical suffix is not evidence of an assigned venue or a timezone. Select the source timezone explicitly. A term never supplies a year.

The parser limits input size, rejects invalid calendar dates and durations and distinguishes a numeric zero from absence. It ignores preceding profile lines, archived work, non-ITE rows and unsupported statuses for persistence. It offers only future final assessments with a blank result and status `Checking`. That status is a filter for candidates, not a guarantee of a booking. Confirm the date with SVU.

Each candidate requires explicit selection. A missing course is created with its code as a provisional name. Existing courses retain their names. An existing or conflicting exam for the same course and term cannot be overwritten from the preview. A transaction rechecks existing records and rolls back if any selected row conflicts. No raw document, personal header, grade or credential is stored. The original clipboard belongs to the operating system and is not cleared by the app.

The parser does not support My Classes, the separate Exam Time Table, LMS exports or a transcript. Importing an archived result is outside the current pilot.
