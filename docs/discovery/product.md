# Product priorities and proposed roadmap

**Problem.** A student has to connect registration, classes, an exam timetable, changing university notices and LMS assignments. A term identifier can refer to exams in a different calendar year. A rule can apply only to one cohort. These are documented [sources of ambiguity](sources.md). The time students currently spend on those tasks has not been measured.

**Proposed first outcome.** An ITE student can answer “What is next, when is it and where should I go?” from the phone in airplane mode. The public website helps visitors evaluate the app and understand a public question without providing private information. Neither product speaks for SVU.

## Essential journeys

1. **Set up a term.** Choose Arabic or English and a term. Find a course by name or code, or enter it manually. Defer plan, date format, appearance and reminder changes. A student who declines notifications can still use the schedule.
2. **Bring in exams.** Choose a supported paste format or enter one exam. Review the year, source time basis, center and any conflict. Accept individual changes. Return to the next event with one tap.
3. **Plan the week.** Open a course, add an assignment or lecture and choose reminder offsets. Mark an assignment submitted while its grade remains unpublished. A personal task can appear alongside course events.
4. **Respond to a change.** Review a revised exam time against the original, keep notes and dismiss the obsolete reminder. After a restart the accepted revision still appears offline.
5. **Explore publicly.** Read a bilingual explanation, inspect a real app screen with fictional records and check installation requirements. A download leads to a verified release. A browser calculation has no login, saved profile or remote submission.

## Priorities and acceptance criteria

P0 is the proposed first mobile pilot and its release safeguards. P1 follows verified data and practical testing. P2 requires demonstrated benefit or new authorization. These are proposed targets, not test results.

| Priority | Capability | Evidence needed to accept it |
| --- | --- | --- |
| P0 | Local setup and courses | From a fresh install with airplane mode enabled, add a course without credentials or permissions, restart, then register it again in a second term. Both attempts remain distinct. Support class, tutor, notes and search by either language or code. |
| P0 | Timeline and exams | Show today's events and the next deadline, weekday, full date with year and month, time basis, countdown, code and center. Keep original values accessible. Verify a cross-year term, different source and device zones, adjacent, overlapping and uncertain times, and missing venue. |
| P0 | Import after sample validation | Confirm one table format against a sanitized example. Preview before write. Pass all [synthetic cases](imports.md) including repeat, conflict, cancel and rollback. With no verified sample the pilot remains manual and reports the gap. |
| P0 | Centers | Offer only checked entries offline, searchable by code, name and available region, city or country. Show provenance, unknown codes and stale addresses. Never auto-navigate to an uncertain pin. |
| P0 | Assignment and reminder basics | Track opening, due, submission and grade states separately. Set a default and multiple event-specific offsets. Demonstrate no duplicate pending alarms after edits, cancellation or restart. Test denied permission, reboot, battery restrictions and clock changes on real Android hardware. Report delivery limits. |
| P0 | Privacy and recovery | Verify zero app-initiated student-data transfers, zero analytics or ad SDKs, no secrets in logs, and usable offline launch. Before real records are entrusted to a distributed build, test backup, restore, deletion, interrupted migration and upgrade from the prior supported schema. |
| P0 | Accessible experience | Complete setup, add, edit, import review and deletion with Arabic RTL and English LTR, light, dark and system appearance, large text and screen reader navigation. No clipped essential labels, blocked controls or color-only status. |
| P1 | Grade scenarios | Start with required exam score and final estimate only after assumptions and scope are visible. Test missing vs zero, impossible targets, exact boundaries, component minima, projects and rounding. Verify identical vectors in both products. |
| P1 | Progress and organization | Add minimum assignment and target score, preparation progress, archived assignments, remaining work, grade trends, semester and cumulative averages only where supported. Exclude unverified plan totals and predictions from published results. |
| P1 | Public site | Ship the independent bilingual overview, real product screenshots using fictional data, installation and release verification, changelog, privacy, limitations, feedback and an evidence-backed utility or guide. No student dashboard, sign-up or protected content. |
| P2 | Further conveniences | Consider calendar files, student-controlled schedule sharing, spreadsheets, PDF/OCR and authorized university services one at a time. Measure accuracy, accessibility, offline cost and privacy before adding them. |

## Public website acceptance

- Pre-render every published topic in both languages. Test HTML with JavaScript disabled for the explanatory content, answer, source and navigation. Verify language, direction, title, canonical, alternate URLs, status codes, sitemap and localized share previews.
- Test keyboard, focus restoration, zoom to 200%, touch and screen readers. Exercise widths of 320, 360, 390, 430, 768 and 1280 CSS pixels plus continuous resizing. Use a 44 CSS pixel action target on the web and 48 dp on Android as design targets. Test long Arabic names and mixed-script codes.
- Check public calculations with network interception and identical fixtures. Typed marks must stay out of requests, storage, URLs and metadata. No personal imports on the site.
- Show only capabilities the captured mobile build demonstrates. Before an approved release, omit the download action and state availability clearly. Never invent testimonials, version numbers, screenshots, checksums or ratings.
- Measure representative routes on a constrained mobile profile. Aim for [Core Web Vitals](https://web.dev/articles/vitals) of LCP ≤ 2.5 s, INP ≤ 200 ms and CLS ≤ 0.1 at the 75th percentile by device class where field data exists. Report lab results separately. Do not introduce tracking to obtain them.

## Delivery sequence

| Phase | Deliverable and review gate |
| --- | --- |
| 0. Discovery | Review this evidence, gaps, product split and recommendations. No product implementation. |
| 1. Definition | Confirm the pilot audience and platforms. Validate sanitized samples with the owner. Identify which features can be released manually and which require further evidence. |
| 2. Architecture | Review ADRs for native tooling, UI, offline persistence, migrations, backup protection, time basis and the versioned contract. Decide application identity, licenses and public repository authorization. |
| 3. Foundation | Only after approval, initialize the applications independently. Establish [repository and CI standards](engineering.md), locale and appearance shells and automated accessibility checks. Test the smallest native scheduling and RTL examples before adopting libraries. |
| 4. Mobile | Deliver thin, tested increments in order of dependency. Start with reference identity, registrations, manual events, preview import and centers. Add supported calculations when verified. Follow with scheduling, assignments, progress and recovery. Unresolved calculations must not block a useful manual timeline. |
| 5. Public website | Build once identity and contracts stabilize. Use genuine bilingual screenshots and guides. Attach a release link only after artifact verification. |
| 6. Verification | Record automated, emulator, physical-device, accessibility, performance, privacy, upgrade and failure-path evidence with versions and known issues. Resolve release blockers. |
| 7. Release review | Prepare owner-signed Android artifacts, checksums, certificate evidence, screenshots, instructions and changelogs. Obtain explicit approval separately for release publication and production website deployment. |

A completed feature needs reviewed requirements, passing relevant tests, academic provenance or explicit uncertainty, offline and accessibility evidence where applicable, synchronized documentation and a focused Conventional Commit. No implementation gate is implied by completion of this review.
