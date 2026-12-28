# SVU ITE Mate · Discovery review

**28 December 2026 · Phase 0 · Awaiting owner review**

SVU ITE Mate is an independent companion for Information Technology Engineering students at the Syrian Virtual University. The primary product is a local-first React Native app. The separate Next.js site is public, bilingual and account-free. Both are intended for eventual open-source publication under Samir Ajaj's ownership.

**Recommendation.** Start with an offline term organizer. A student chooses a term, adds courses and sees the next exam or assignment with its actual date, time basis and location. Add paste-and-review import after confirming one real table structure with invented values. Defer automatic pass predictions and remaining-credit claims until their policy scope is established.

## Decisions supported by the investigation

- **Keep the actual date.** The [S24 announcement](https://svuonline.org/ar/news/7835) puts the start of this group's exams in March 2025 and explicitly uses Syrian time abroad. A term is a label. A center location does not identify the timetable's time basis.
- **Keep the plan independent of the term.** The [ITE regulations](academic-rules.md) distinguish entry cohorts. The summary sets bounds for ordinary assessment weights. A universal calculator would obscure exceptions.
- **Review catalog anomalies.** The Arabic and English course tables agree across 79 rows and 77 codes. Some prerequisites differ by specialization, two references do not resolve, and adding block totals alone gives 299 or 301 units. A student-facing progress indicator needs further evidence.
- **Use student-controlled data.** Public guides establish likely fields but do not confirm a supported current API. A no-login app can make manual input useful now and add safe local imports later.
- **Keep the web boundary clear.** Publish product evidence, release instructions, public references and local utilities. Private records, course schedules and reminders belong on the phone.

## Review packet

| Requested deliverable | Where to review it |
| --- | --- |
| 1. Notrace engineering assessment | [Source, history, CI, signing and community practices](engineering.md) |
| 2. SVU and ITE research inventory | [Official links, scope, dates, document fingerprints and limitations](sources.md) |
| 3. Preliminary academic model | [Relationships, local data, time, recovery and shared versions](domain.md) |
| 4. Verified and unresolved academic rules | [Cohorts, marks, graduation and the bilingual catalog audit](academic-rules.md) |
| 5. Authorized import possibilities | [Interface coverage, options, transaction and synthetic examples](imports.md) |
| 6. Prioritized requirements | [Student journeys, priority and acceptance criteria](product.md) |
| 7. Feasible technology choices | [Mobile alternatives, shadcn/ui, RTL, accessibility, SEO and AEO](technology.md) |
| 8. Proposed MVP and roadmap | [Delivery sequence and release gates](product.md) |
| 9. Owner input | Decisions and sample request below |

## Owner input

| When needed | Decision or evidence | Recommended starting point |
| --- | --- | --- |
| Now | Pilot audience and outcome | Android first, bilingual from day one. Prioritize the offline timeline, manual courses and exams, reviewed import, basic assignments and local reminders. Confirm whether iOS must ship in the first pilot. |
| Before parsing | Structure of current student tables | Provide the headers and one fictional row each for **Exam Time Table** and **My Classes**. Keep delimiters and date formatting. See [safe sample instructions](imports.md). No login, ID, private URL or actual grades. |
| Before academic automation | Current plan identifiers, decisions or published examples | Seek the latest ITE circulars on component floors, rounding, assistance, repeats, average and credit reconciliation. Confirm the time basis for each supported term. Owner recollection is a research lead, not an official rule. |
| Before selecting native tooling | App foundation and privacy model | Evaluate Expo development builds, SQLite and React Native Reusables against a small Android test. Approve backup protection and device transfer separately. |
| Before publishing source | Public GitHub creation and licensing | Confirm creation of `samirajaj/svu-ite-mate` and `samirajaj/svu-ite-mate-web` and choose a license for each. MIT is a candidate for original code. Check academic content, font and brand rights independently. |
| Before distribution | Application ID, owner signing identity, domain and hosting | Keep signing material local and private. Approve production deployment and each public release separately. |

## Status and verification

This packet contains research and proposals only. No app or site scaffold, published repository, production rule, live university integration, signed package or deployment is part of Phase 0. The university emblem has not been adopted as the project identity.

| Discovery check | Observed result |
| --- | --- |
| Notrace | Read-only inspection of a pinned revision, workflow results and release listings. |
| University pages | Of 27 distinct HTML links, 26 returned HTTP 200 in the direct check. The SVUIS client handshake failed in that check. The public sign-in page was separately readable through a browser-based fetch. |
| Source documents | Recomputed all nine PDF digests and page counts against the source register. Each matched. |
| Catalog | Repeated the extraction from both locales and checked all five blocks, credit sums, duplicate codes and unresolved references. Both runs agreed. |

No authenticated screens, real-device behavior, product tests or performance results are claimed. These observations are dated evidence for the next review.
