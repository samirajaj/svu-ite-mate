# Local storage and import boundary

The Android preview uses Expo SQLite in app-private storage. [The repository functions](../src/data/planner.ts) use bound values, foreign keys, WAL and transactional migrations. The student can remove individual dates or a course with its linked dates after confirmation. Removing this preview or clearing app storage can lose records. No user backup or restore is available yet.

| Version | Behavior                                                                                                                                                              |
| ------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1       | Registrations are unique within a term by normalized course code. Events belong to a registration. A preferences row tracks language and appearance.                  |
| 2       | A nullable end timestamp preserves existing rows without guessing a duration. Imported exams can now be checked for partial overlap. Adjacent intervals are distinct. |
| 3       | A nullable section keeps old registrations intact. Weekly sessions belong to a registration and are deleted with it.                                                  |

Event times are Unix milliseconds with an explicit IANA source zone. The editor displays phone time and retains the original zone for an unchanged time. Moving an imported appointment preserves its duration. A manual event has no known end. Newer schemas are rejected without resetting the database.

## Supported paste formats

These three fictional examples refer to the same registration. Their formats come from owner-provided report structures reviewed on 2026-12-28. They describe observed layouts without a guarantee for future portal versions. No portal access is needed. Start at the column headings. Omit any profile, account or login details.

Choose the report each time. For exams, check the university notice and explicitly choose the source time zone. Only Damascus and the device zone are offered. If neither matches, skip the import. Verify each proposed change before selecting it. You can leave the preview without saving.

### My Classes

```text
Course	Term	Class	Tutor	Tutor mail	Session Time
Mock Studies	F81	ITE_DEMO901_C11_F81	Tutor A	account_a	Monday_12:00_14:00
Mock Studies	F81	ITE_DEMO901_C11_F81	Tutor B	account_b	Monday_12:00_14:00
```

This creates one registration and shows one weekly meeting. The weekday and clock times are preserved as printed. They do not establish a start date, academic calendar or recurrence range. Instructor names and contact identifiers are excluded by default. Opting in stores them locally with the selected registration. A contact identifier is kept as provided, without guessing an email domain.

### Exam Time Table

```text
#	Course	Class	Date	Start Time	End Time	Duration	Telecenter
1	DEMO901	ITE_DEMO901_C11_F81	2082-03-17	10:30:00	11:45:00	1 Hours,15 Minutes	DEMO_tc / Exampletown
```

The parser accepts the tabular form above and the collapsed layout where all rows run together. It checks the class code, full date, clock times and stated duration. Past dates are flagged. A conflicting section blocks a selection. When a single exam has the same registration, start and end, you may fill its empty venue. A saved location stays untouched.

### Assessment

The preview accepts tab-separated assessment rows beginning with the header below. Paste through the explicit import screen. This example is fictional.

```text
#	alert	Assessment	Start Time	End Time	Status	Action
1		ITE_DEMO901_C2_C4_F81_final_2082-03-17_Region	2082-03-17 10:30:00	2082-03-17 11:45:00	Checking
```

The term precedes the assessment type. Multiple section tokens, including prefixed section identifiers, may appear. A geographical suffix cannot establish the assigned venue or source time zone. A term never supplies a year.

The parser limits input size, rejects invalid calendar dates and durations and distinguishes a numeric zero from absence. It ignores preceding profile lines, archived work, non-ITE rows and unsupported statuses for persistence. It offers only future final assessments with a blank result and status `Checking`. That status is a filter for candidates, not a guarantee of a booking. Confirm the date with SVU.

## Saving and privacy

An exam can create a missing registration with its code as a provisional name. A later My Classes import can fill in the name, section and weekly sessions. A different name or section requires review. The importer checks for changes in one transaction and rolls back the batch if a selected row conflicts. No raw document, personal header, grade or credential is saved. The original clipboard belongs to the operating system and is not cleared by the app.

LMS exports, transcripts and archived grades are outside the pilot. When reporting a parser issue, reproduce the layout with invented values.

## Offline address references

The preview includes a small snapshot from the public SVU directory, checked on 2026-12-28. These undated listings carry no term-specific booking information. English labels are project translations. Confirm the current address before travelling.

- [Damascus, Faculty of Informatics Engineering](https://svuonline.org/ar/telecenters/fitetc)
- [Damascus, Mechanical and Electrical Engineering](https://svuonline.org/ar/telecenters/hamaktc)
- [Doha, Bin Mahmoud](https://svuonline.org/ar/telecenters/qatartc)

The app keeps the original venue label. Only matching codes and cities can supply an address. An unknown combination has no suggested address.
