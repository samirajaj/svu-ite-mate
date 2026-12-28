# ITE rules and catalog audit

All IDs refer to the [source register](sources.md), checked 2026-12-28. **Verified** means the cited source says this within its stated scope. **Historical** means a particular cohort, dated event or older interface. **Unresolved** blocks an automatic decision. **Derived** means arithmetic or comparison performed during this review. A student entry and a prediction must always remain distinguishable from a published result.

## Cohort comes first

The [Arabic](https://svuonline.org/ar/program/ite) and [English](https://svuonline.org/en/program/ite) program pages describe Information Technology Engineering, with Software Engineering (SE), Artificial Intelligence (AI) and Systems and Computer Networks (SCN). Students can know their semester before knowing their applicable plan. Allow them to start organizing deadlines with no plan selected.

| Question | Verified or historical evidence | What remains unresolved |
| --- | --- | --- |
| Which cohort? | P2 art. 18 expressly applies arts. 13, 14 and 17 to new registrants from Fall 2018. Older students have separate conditions for courses, projects and progression. | Confirm later amendments, transfers, re-entry and which identifier assigns a student to a plan. A term like F25 is insufficient. Never map ISE automatically to ITE. |
| Passing an ordinary course | P1 and P2 art. 13 use a 100-point scale, a final threshold of 60, coursework at most 30% and a written exam at least 70%. P2 art. 18 records the earlier 50% overall threshold with 40% minima for both components. | Exact weights per course, component maxima, multiple assignments, exceptions and whether thresholds are evaluated before rounding. A fixed 30/70 preset cannot be inferred from bounds. |
| Component minima | P3 art. 32 requires at least 40% of each component's maximum as well as the applicable overall threshold. P4 describes an aggregate coursework floor where several assignments exist. | P4 omits ITE from its program list. Confirm current ITE application, any exceptions and precedence with P2. A component percentage must be evaluated on its native scale. |
| Rounding | P3 arts. 36–37 describe rounding assignments, exams and graduation average to two decimals and rounding the course mark upward to a whole number. | Tie handling and sequence relative to weighting, pass checks and assistance need current examples. A raw 59.01 must not silently become a predicted pass. |
| Assistance | P3 arts. 39–45 set conditional cases including progression, graduation and avoiding exhaustion. P4 describes up to two marks and a distinct up-to-six case with allocation and combination limits. | Eligibility, applicable decisions, order, workload and the effect on averages cannot be resolved for a specific student here. Never add assistance to a prediction. Preserve confirmed adjustments separately. |
| Projects | P2 arts. 10 and 14 describe eligibility at 180 and 240 units, respectively. For art. 14 the supervisor contributes up to 40 points and the panel up to 60. Each project requires 60/100. P2 art. 18 gives older milestones of 90 and 120 hours. | Confirm prior project submission vs pass, special approvals and whether the student is in the older rules. Do not run projects through an ordinary written-exam calculator. |
| Progression and registration | P2 arts. 11 and 15 give 16–36 units per semester and thresholds 40, 100, 160, 220 for years 2–5. Art. 15 distinguishes language placement exemptions from equivalent transferred units. | Exceptions near graduation, historical progression, failed prerequisites and discretionary approvals need verification. No enrollment eligibility promises. |
| Graduation | P1 and P2 arts. 16–17 require at least 300 units, the applicable general, core and specialization requirements, both projects, minimum nine semesters, maximum ten years, grade conditions and fee settlement. | The project cannot certify graduation or infer financial clearance. Display academic progress only against a reviewed plan. |
| Average | P2 art. 16 and P3 art. 35 describe the graduation average as the sum of passed marks multiplied by their credits divided by the corresponding credit sum, including the projects. | Student Current Average, semester and cumulative calculations may differ. Verify repeats, non-credit passes, exemptions, failures, assistance, withheld grades and official precision. No conversion to a four-point GPA. |

For each future policy store the decision and clause, program, plan, entry cohort, track if relevant, course or assessment type, effective terms, denominator, rounding sequence and reviewer. If zero or multiple policies match, keep the official calculator unavailable and explain the missing input. A clearly labeled what-if calculation can accept explicit weights and thresholds, with no claim about an official outcome.

## Catalog reconciliation

**Derived from P1.** Extract the five course tables in order, exclude the progression table and two header rows per block, collapse whitespace within each cell and compare code, English name, Arabic name, prerequisite text and credit value. The two locales matched across all 79 rows, representing 77 distinct codes. These are observations of the published tables, not a canonical catalog.

| Block | Rows | Sum of listed units |
| --- | ---: | ---: |
| General | 13 | 47 |
| Basic | 37 | 199 |
| SE | 10 | 53 |
| AI | 9 | 53 |
| SCN | 10 | 55 |

The 50 common rows sum to 246. Simply adding each specialization block gives **299, 299 and 301**, respectively. Those sums cannot establish an individual study path. Resolve the official selection and credit rules before displaying remaining units. Do not change a value to make the totals match.

| Example | Evidence | Data consequence |
| --- | --- | --- |
| `BPG401` → `BPG402` | Programming I / برمجة (1) and Programming II / برمجة (2), 5 units each. The second lists the first. | Store identifiers and both display names separately. |
| `BDBL501`, `BDB501` | The lab text specifies parallel study. | Model co-registration separately from a prior pass. |
| `GEN301`, `GEN401` | English I and II list 0.0 units. | Zero is data. Neither null nor zero implies an exemption. |
| `SIR601`, `SSW601` | Listed in SE and AI with different prerequisites. SE adds `SSE602` for the first and `SDE601` for the second. | A shared identity can have distinct plan membership and dependency edges. |
| `ACV601` | P1 lists `IIP601`, absent from the tables. P2 p. 13 lists `AIP601`. | Retain both observations as a conflict pending resolution. No automatic spelling repair. |
| `GPM601` | P1 and P2 p. 9 list `BSE501`, absent as a course in P1. `BSE601` is present. | Similarity does not establish an alias. Ask for the official equivalence or correction. |

## Boundary cases for a future shared contract

These are proposed synthetic test expectations, with no student data and no claim that a production engine was run.

| Inputs | Expected behavior |
| --- | --- |
| Hypothetical weights 30/70, 80/100 coursework, target 60, whole exam points, no intermediate rounding or assistance | Raw target requires 36 ÷ 0.70 exam points. 51 gives 59.7 and 52 gives 60.4. Show 52 only under these explicit assumptions. |
| Same scenario, coursework 39, explicit coursework minimum 40 | Indicate unmet coursework minimum even if a high exam score would meet the total. |
| Conditions absent, unpublished coursework, published zero, or no positive credit denominator | Distinct states for unsupported policy, unknown grade, known zero and undefined average. |
| Two eligible marks 80 × 4 and 70 × 6, plus a zero-unit pass | Weighted result 74 under this fixture. No double counting a repeated attempt. |
| Target above attainable maximum, no exam component, project assessment, conflicting policy versions | Report unreachable target, inapplicable tool or missing verification. Never clamp a result to a passing score. |
