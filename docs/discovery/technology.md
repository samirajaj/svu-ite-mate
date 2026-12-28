# Technology options and interface direction

The owner chose React Native for mobile and Next.js with shadcn/ui and Tailwind CSS for the public site. Arabic, English, RTL, LTR and public discoverability are requirements. The following recommendations are candidates for an architecture decision after review. No application packages are installed.

## Choices within the requested stack

| Decision | First candidate | Alternative and trade-off | Evidence needed before adoption |
| --- | --- | --- | --- |
| Mobile toolchain | [React Native with Expo](https://reactnative.dev/docs/environment-setup), a development build and local Android builds. No cloud build service required. | Bare React Native gives explicit Gradle and Kotlin control with more native tooling to maintain. | Produce a reproducible offline-capable release build, inspect networking and permissions, confirm local signing and exercise timezone and reboot behavior. Use bare RN if the candidate cannot meet those needs. |
| Mobile components | [React Native Reusables](https://github.com/founded-labs/react-native-reusables) with NativeWind. A community project with editable component source, separate from shadcn/ui. | [React Native Paper](https://reactnativepaper.com/) provides a mature Material design language with a different default appearance. Wrapping every native primitive ourselves increases the accessibility burden. | Compare an Arabic date row, selection sheet, form errors, dialog focus and icon help with TalkBack, large text and dark mode. Check current framework compatibility, licenses, maintenance and bundle size. |
| Storage | [SQLite via expo-sqlite](https://docs.expo.dev/versions/latest/sdk/sqlite/) for transactional linked attempts, events and reminders. | A native SQLite adapter adds maintenance but allows platform-specific control. Simple key-value storage suits only small preferences. | Measure migration, cancellation and restore on a modest device. Approve data protection and export behavior separately. |
| Local notifications | Evaluate [expo-notifications](https://docs.expo.dev/versions/latest/sdk/notifications/) using only local scheduling. | A small native adapter can cover a demonstrated gap. It adds OS-version maintenance. Avoid a parallel scheduler. | Check manifest changes, denied permissions, channels, editing, reboot, power saving, time changes and duplicate prevention on hardware. No push token or remote delivery service. |
| Website rendering | Next.js App Router with [pre-rendered locale routes](https://nextjs.org/docs/app/guides/internationalization) and client boundaries limited to interactive tools. Evaluate [static export](https://nextjs.org/docs/app/guides/static-exports) for the approved host. | A Next.js server can support dynamic behavior if a real requirement arises. It adds runtime operations. | Validate static paths, image strategy, headers, sitemap and 404 handling on the intended host. No server database, account, profile, private inputs in URLs or background analytics. |
| Shared academic logic | Small pure TypeScript core, reviewed JSON data and shared vectors pinned between checkouts. | An external service breaks offline use. Two hand-written calculators create drift. | Run [the same contract](domain.md) in both CIs. Verify numerical boundaries, reviewed version and evidence scope. |

Use strict TypeScript, locked dependencies and minimal local state. Inspect the final dependency tree before pinning a toolchain. A registry component becomes maintained application code after installation. Review its diff and upstream license. Do not require Docker, a hosted sync service or a third repository.

[Android notification permission](https://developer.android.com/develop/ui/compose/notifications/notification-permission) and [alarm scheduling](https://developer.android.com/develop/background-work/services/alarms) are separate concerns. Ask for permission when the student enables reminders. Start with ordinary scheduling and disclose possible delays. Exact alarms need separate justification and platform review. The first-run experience must work with every optional permission denied.

## Visual direction for review

Build the identity around a readable academic timetable. Give each event one aligned time column, a full course name, a smaller isolated code and the next action. Expand the row for original values, source and reminders. Use a quiet paper background, dark ink, deep blue for focus and a restrained warm highlight for upcoming work. Pair urgency with language and an icon. Avoid promotional statistics, gradients, repeated card grids and ornamental analytics.

Test locally bundled [IBM Plex Sans Arabic](https://github.com/google/fonts/tree/main/ofl/ibmplexsansarabic) with [IBM Plex Sans](https://github.com/IBM/plex), including the applicable font license. Check letter joining, diacritics, numeral width, fallback and line height at large sizes. The supplied university image is a color reference. Use an original independent mark and a non-affiliation statement in both languages. Do not copy the university seal or imply endorsement.

### Web component policy

1. Check [the official catalog](https://ui.shadcn.com/docs/components) and the installed registry before adding any UI. After initialization inspect `shadcn info --json`, search, then consult `shadcn docs <component>` for the chosen base. Use the configured icon set and built-in variants first.
2. Feature code composes shadcn components. Use structural containers and landmarks only for layout. Use Next.js navigation, image and metadata APIs and shared typography components that preserve real heading levels. No hand-written native controls, clickable containers or one-off form widgets. A missing primitive needs a documented registry search and shared resolution before use.
3. Keep one `global.css` for the Tailwind entry and semantic theme tokens. Use utility classes for layout, logical spacing and responsive behavior. No extra stylesheets, custom CSS classes or inline styling in features. Set [shadcn RTL support](https://ui.shadcn.com/docs/rtl), verify direction in overlays, and mirror directional arrows only. Keep course IDs, times and mixed-script values readable in isolation.
4. Compose `FieldGroup`, `Field`, labeled `Input` and errors for numerical tools. Prefer `ToggleGroup` for small option sets and `Sheet` for details on narrow screens. Give each dialog a title and restore focus on close. Verify success and error announcements.
5. Use icon buttons for compact actions with a localized accessible name and [Tooltip](https://ui.shadcn.com/docs/components/tooltip) on hover and keyboard focus. Provide Escape dismissal and visible focus. Keep the purpose of downloads, confirmations and destructive actions explicit in adjacent content. Never rely on a tooltip to convey a warning or required instructions.

### Native behavior and accessibility

Use the same hierarchy, names, semantic theme roles and icon meanings through a reviewed native component set. Native navigation, safe areas, software keyboards, back behavior, [layout direction](https://reactnative.dev/docs/i18nmanager) and [accessibility labels](https://reactnative.dev/docs/accessibility) need device checks. Do not embed the website in a WebView.

On touch, show context beside unfamiliar icons or use a labeled action sheet. Long-press help can supplement visible meaning. Require an explicit confirmation step for import, restore and deletion. Test TalkBack reading order, large system text, light/dark/system appearance, narrow phones, landscape, tablets and reduced motion. Follow [WCAG guidance on hover and focus](https://www.w3.org/WAI/WCAG22/Understanding/content-on-hover-or-focus.html).

## Public search and answer design

| Concern | Proposed test |
| --- | --- |
| Language discovery | Every public topic has an Arabic and English URL, e.g. `/ar/exams` and `/en/exams`. Set root language and direction on first render, a self-canonical URL, reciprocal absolute alternates including self, and a meaningful fallback selector. Switching language preserves the topic. Check [Google localized versions](https://developers.google.com/search/docs/specialty/international/localized-versions). |
| Indexability | Render the title, one primary heading, direct answer, instructions, sources and meaningful links in HTML without client JavaScript. Use [Next metadata](https://nextjs.org/docs/app/api-reference/functions/generate-metadata), translated descriptions and social previews, crawlable links, robots rules and a sitemap of canonical public pages. Keep drafts and unresolved reference pages out of search. |
| Answer quality | Match actual student questions in each language. Lead with a short answer, then a worked example, scope, exceptions, date and university links. Cite the specific clause or term. Add structured data only where it faithfully represents visible content, such as breadcrumbs or a real software release. Test that translations agree. No fabricated reviews, hidden FAQs or promised search rankings. |
| Performance and privacy | Keep explanatory copy static, self-host fonts, reserve image dimensions, optimize real screenshots and load below-fold media lazily. Inspect the network while entering scores. Inputs must stay in memory and out of URLs, analytics and logs. |
| Results | Follow [Google guidance on generative AI search](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide). Evaluate whether a reader can answer a question from the page and find the evidence. AEO has no guaranteed inclusion mechanism. |

**Example of a bilingual answer grounded in [T2](sources.md)**

> **هل يحدد رمز الفصل سنة الامتحان؟** لا. بدأت امتحانات فصل S24 للمجموعة التي تضم الهندسة المعلوماتية في 15 آذار 2025. راجع التاريخ والتوقيت والمركز في جدول امتحاناتك الشخصي.

> **Does the term code tell me the exam year?** No. Exams for the S24 group that included ITE began on 15 March 2025. Check your personal timetable for the date, time and center.

Link each version to the [S24 notice](https://svuonline.org/ar/news/7835). A historical example must never look like a current personal appointment.

## Design tools checked during discovery

The following agent skills were installed at user level from pinned source revisions. They support later implementation and review. They are not application runtime dependencies.

| Skill and pinned source | Intended use |
| --- | --- |
| [shadcn](https://github.com/shadcn-ui/ui/tree/42c55c5e1be513ae0229df1a328816b6bd116e62/skills/shadcn) | Official registry lookup, composition, RTL and icon conventions. See [official installation guidance](https://ui.shadcn.com/docs/skills). |
| [frontend-design](https://github.com/anthropics/skills/tree/719bc4d770751e89b8937629f83a2f87bcdef070/skills/frontend-design) | Develop a distinctive typographic hierarchy grounded in student tasks. |
| [web-design-guidelines](https://github.com/vercel-labs/agent-skills/tree/18e8440f8e9eebe072fe1617bf19af957e942a97/skills/web-design-guidelines) | Audit keyboard, accessible names, error states, motion and responsiveness. |
| [vercel-react-native-skills](https://github.com/vercel-labs/agent-skills/tree/18e8440f8e9eebe072fe1617bf19af957e942a97/skills/react-native-skills) | Native navigation, lists, platform behavior and font configuration. |
