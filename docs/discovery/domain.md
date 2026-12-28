# Preliminary academic domain model

Proposed for review. This describes behavior and integrity constraints, without fixing the database schema or requiring a third repository. The [policy findings](academic-rules.md) explain why entry cohort, specialization, semester and exam time are independent.

## Relationships

```mermaid
erDiagram
    Program ||--o{ PlanVersion : defines
    PlanVersion ||--o{ PlanCourse : contains
    Course ||--o{ PlanCourse : appears_in
    PlanCourse ||--o{ Requirement : constrains
    Course ||--o{ Offering : offered_as
    Term ||--o{ Offering : groups
    Offering ||--o{ Section : schedules
    Offering ||--o{ Registration : attempted_as
    Section o|--o{ Registration : selected_for
    Registration ||--o{ Assessment : has
    Assessment ||--o{ ScoreObservation : records
    Assessment o|--o{ Event : schedules
    Registration o|--o{ Event : contextualizes
    Center o|--o{ Event : hosts
    Event ||--o{ Reminder : requests
    ImportBatch o|--o{ Change : proposes
```

### Reference data shared by both products

| Entity | Meaning and invariant |
| --- | --- |
| Program and PlanVersion | Program code, admission cohort and applicability interval with a source. Represent a plan revision independently of the publication date. A student's plan can be unknown. |
| Course and CourseAlias | Stable internal ID, official code as printed and localized names. Only documented, scoped equivalences may resolve aliases. Never join on translated names alone. |
| PlanCourse and Requirement | Plan, track, block, credits and requirement type. Store prior pass, concurrent enrollment, project submission and earned-unit thresholds separately. Retain original prerequisite text and unresolved references. |
| Term | Opaque code, program scope, optional published dates and precision. A term label never supplies the year of an exam. |
| AssessmentPolicy | Versioned applicability, components, scales, thresholds, rounding order and exception scope. Unresolved rules stay inactive. A prediction records the policy version and stated inputs. |
| Center and CenterRevision | Stable ID, original and scoped codes, bilingual names where available, country, optional governorate, city, verified address, optional map provenance and validity. Store address history separately. |
| Evidence | Publisher, URL, page, article or row, locale, publication date when known, checked date, scope, status, supersession and reviewer. Conflicting sources coexist until resolved. |

### Personal records on the phone

| Entity | Fields and invariants |
| --- | --- |
| Preferences | Locale, direction, appearance, date and clock format, default reminder offsets and optional cohort. No university identity required. |
| Offering, Section and Instructor | Course plus term and program. A section can have multiple instructors, contact references and lecture occurrences. A changed tutor does not create a new course. Store only needed contact information. |
| Registration | Local ID, offering, attempt, selected section if known, status, notes and optional preparation progress. A repeat retains earlier grades and events. Preserve a provisional course when catalog resolution fails. |
| Assessment | Type, title, parent registration, policy if known, opening and submission dates, cutoff if available, submission state, archived state and progress. Link exam sittings separately from re-enrollment. |
| ScoreObservation | Component or final result, numeric value if known, maximum, publication state, source and recorded time. Keep zero, missing, unpublished, exempt and withheld separate. Preserve prior observations after corrections. |
| AverageSnapshot and Estimate | Record a reported average with its exact label, term, scale and source. Derived results have separate IDs, inputs, assumptions and calculation versions. Neither overwrites the other. |
| Event | Exam, assignment, lecture or personal task. Preserve original date, time, center text and source zone independently of the display zone. Store a resolved instant only if unambiguous. A personal task can stand alone. |
| Reminder | Event, offset, local scheduling identifier, requested state, actual scheduling state and event revision. Unique per event and offset. A permission denial is a state the student can see. |
| ImportBatch and Change | Local source type, parser version, selected field changes, normalized identity and outcome. Keep only necessary accepted academic values, no raw documents. Rejected and preview data remain temporary. |

For example, an October registration followed by a rescheduled exam changes an event revision. A second attempt next term creates another registration. Both attempts still point to the same catalog course. An imported result must match the intended attempt before it affects progress.

## Time, privacy and recovery

- Keep the source time basis, center zone and display zone separate. T2 in the [register](sources.md) gives a concrete Syrian-time example abroad. Show source and converted day and date when conversion changes the day. Require confirmation for missing years, ambiguous daylight-saving transitions, invalid dates and conflicting offsets.
- Use a single transaction for related academic changes. Reconcile desired alarms against scheduled ones after edits, cancellations, permission changes, reboot, clock or zone changes and app restart. Require device evidence for each recovery path. Show overdue work in the app even when notifications are unavailable.
- Keep the personal database app-private, with foreign keys, versioned migrations and parameterized queries. Test upgrades on prior synthetic databases. A failed migration must preserve the source and offer recovery. No automatic reset.
- Inspect platform backup and transfer rules against the [Android backup documentation](https://developer.android.com/identity/data/autobackup). Exclude private records from automatic cloud backup, logs, crash reports and routine build artifacts. Test device transfer separately. Sandbox storage alone makes no claim of encryption.
- User-directed backup needs an approved protection model. Validate version, integrity, relationships and supported size in staging before a restore preview. Require confirmation and atomically switch only after successful checks. On failure retain the original. Explain that exported copies remain under the user's control. Explicit deletion must cancel pending alarms and remove personal data and caches.

## Keeping two independent repositories consistent

1. Propose the mobile repository as the authority for a small platform-independent TypeScript module, validated public reference snapshots, bilingual terms and synthetic fixtures. Keep database and UI dependencies outside it. Admit a source only after review of applicability and redistribution rights.
2. Record a manifest with schema version, rules version, dataset version, effective scopes, evidence IDs, reviewed commit and file checksums. The source commit is recorded by the consumer. Avoid a self-referential hash.
3. The website vendors the exact reviewed subset at a pinned commit via a normal PR. A reviewer checks the upstream diff and provenance. No live dependency on a mobile device, registry or university connection. No copied private schemas or records.
4. Both CIs validate manifest integrity, supported versions, identifiers, bilingual completeness, dependency references and identical golden examples. Conflicted facts cannot enter the active dataset. Test offline from the lockfile and vendored snapshot. Fail review for local edits to the shared copy.
5. An update PR runs both the prior and proposed fixtures and documents intentional changes. Require parity for matching policy versions and block a new public calculator until its scope matches the reviewed mobile version. Surface the applied version and date. A rollback restores the previous compatible bundle without changing saved attempts.

See the [import workflow](imports.md) for duplicate handling and conflict examples. These are design and test requirements. No migration, parser, mobile database or executable policy has been created.
