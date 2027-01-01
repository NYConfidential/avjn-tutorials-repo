# T01 Implementation roadmap

Repository `NYConfidential/avjn-tutorials-repo`, integration branch `dev`. React V1 lives at `avjn-tutorials/public/content/react/` and remains the comparison baseline. React TypeScript V2 lives at `avjn-tutorials/public/content/react-v2/` and TypeScript Tutorial at `avjn-tutorials/public/content/typescript/`. Review [audit findings](T01-Technical-Audit.md), [measurement rules](T01-Content-Baseline.md) and [curriculum IDs](T01-Proposed-Curriculum.md) before starting a subsequent assignment.

## Sequential assignments

| Task | Scope and file ownership | Acceptance and evidence before promotion |
| --- | --- | --- |
| **T01** | Audit all 16 modules, design both paths and register the V2 copy. Allowed writes are React V2 JSON, one registry entry and these four documents. | V1 unchanged against the audit commit. All 50 non-curriculum files are byte-identical in the V2 copy, and curriculum differences are limited to title/version. Verify both catalog entries and reader routes, static V2 selection, structure and distinct route identities. Commit to dev and trigger deployment. |
| **T02** | Complete standalone TypeScript modules 17–32. Own baseline standalone TypeScript subsections in 1, 6, 7, 9, 14 and 15 for aligned references and practice, using the baseline classification. Cover mixed TS setup in 1 with the React path in T03. | 60,000–90,000 words in the standalone path, preferred 78,000. All 16 modules teach and assess without a React dependency. Compile every runnable solution in its named toolchain, exercise decoder/error paths, verify the declared package consumer modes, and render the visual and reader sample. Record complete subsection practice coverage for the scopes owned here. Resolve F09 and TypeScript portions of F01/F06/F07/F14/F15 and F17–F20. |
| **T02S** | Publish completed TypeScript IDs 17–32 independently. Reframe React M09 around applied patterns and preserve legacy IDs. | Preserve the 78,614 TypeScript words, verify both static tutorial routes and shared example navigation, and document saved-state compatibility. See the [completion report](T02S-Completion-Report.md). |
| **T03** | Enrich React fundamentals in eight separate assignments, one module each from M01 through M08. Own the remaining React, mixed setup and shared support subsections of the assigned module. Add and validate exercises, solutions, worked examples, visuals and assessments for that scope. | Approx. 39,000 net React words toward the final target. Demonstrate the setup, typed components, state/forms, effects, stores, routing/data, tests and release example. Validate failure cases and keyboard operation. Address F01–F08 and applicable F17–F20. |
| **T04** | Enrich M09 through M16 in separate assignments, one module per assignment. Scope M09 to React-specific applied content. Assign React-specific IDs to additions in shared topics. Use current toolchain baselines and reference TS chapters where required. | Approx. 37,000 additional net React words. Demonstrate a trace-backed rendering lab, a pinned SSR/framework lab, an accessible widget and a migration/deployment exercise. Check version/platform-specific behavior, responsive visuals and assessment answers. Resolve F10–F16 and applicable F17–F20. |
| **T05** | Implement the TypeScript capstone at ID 33 in TypeScript Tutorial and the React capstones at IDs 34–35 in React TypeScript V2. Verify navigation between the tracks. Keep the independent TypeScript module budget separate from capstone integration. | Three complete projects with local data, file inventory, commands, assertions, solutions, visual explanations and rubrics. Approx. 8,790 net React words from 34–35. Measure final React range, and verify links, prerequisites and integration with earlier exercises. |
| **T06** | Validate the whole edition and correct defects within the V2 content boundary. | Report final track counts, lab range coverage for every subsection, 1:1 solution matching, visual coverage, assessment validity, module/topic reachability, V1 identity and results for supported production-preview viewports. Re-run capstones from clean environments. Report unresolved incompatibilities and identify the deployed dev commit. |

The planned phase word allocations are estimates. The final ranges in the baseline and curriculum are the acceptance thresholds. Use the ID classification ledger to review incremental counts and keep changes in instructional scope.

## TypeScript implementation progress

| Increment | Curriculum IDs | Instructional words | Ledger and validation |
| --- | --- | ---: | --- |
| T02A | 17–20 | 18,580 | [Completion report](T02A-Completion-Report.md) |
| T02B | 21–24 | 20,530 | [Completion report](T02B-Completion-Report.md) |
| T02C | 25–28 | 20,356 | [Completion report](T02C-Completion-Report.md) |
| T02D | 29–32 | 19,148 | [Completion report](T02D-Completion-Report.md) |

T02D has added modules 29–32 with 19,148 instructional words, completing the 16-module independent TypeScript track at 78,614 words. T02S separates these modules into TypeScript Tutorial and keeps the React-only baseline at 188,423 words. T03 starts React enrichment toward 273,213 React-only words.

## React implementation progress

| Increment | Scope | Net React instructional words | Status |
| --- | --- | ---: | --- |
| T02SR | TypeScript reader module labels based on curriculum order | 0 | Integrated independently at `1f87859`. Azure workflow #364 initiated. |
| T03A.1 | M01 Getting Started, including tooling, React-applied TypeScript and the first component | 5,236 | All 62 subsections complete. See the [completion report](T03A-Completion-Report.md). |
| T03A | M02 Components and Props | 5,860 | Feature checkpoint covers 4 lessons and 64 subsections, with 192 examples, 128 solved exercises, 9 visuals, 141 quiz questions and 78 interview questions. |
| T03A | M03 State and Events | 5,668 | Feature checkpoint covers 4 lessons and 69 subsections, with 207 examples, 138 solved exercises, 7 visuals, 152 quiz questions and 84 interview questions. |

M02–M04 are assigned together under T03A. Track each module separately and push completed lesson checkpoints before continuing. Integrate the three completed modules and affected documentation after assignment-level validation. Treat phase word allocations as estimates and use each module’s remaining gaps to set its scope.

## Validation for each assignment

1. Pin the current `origin/dev` and diff against it. Scope changes to the applicable tutorial’s JSON or allowed visual types, authorized registry changes and affected documentation. Recheck the V1 tree and all prior stable identifiers; preserve the order of existing code examples.
2. From `avjn-tutorials/`, run `npm run validate:content`, `npm run lint`, the formatting check on changed files, `npm run build` and `npm run check:budget`. Report existing check failures separately with baseline evidence. Validate changed-topic assessment requirements using the content guide and validator, including two questions per applicable subsection, 6–30 quiz questions per topic and a target of five interview questions per topic with at most six. Review inline quiz entries from M8 for migration to topic assessments if their teaching value is unique.
3. Review the exercise ledger by subsection. Count 2–5 prompt tasks and exactly as many complete solutions, with explanations and reproducible outcomes. Run declared runnable examples and solution code in the intended versioned runtime. Confirm output questions by execution and bug answers by typecheck or runtime. Capture fixture and command details so another reader can repeat the checks.
4. When an assignment calls for browser validation, open V1 and V2 independently using the catalog and shared topic IDs. In V2, open representative topic quizzes, interview panels, exercise panels and solution examples. Cover representative changed visuals in a production preview. Keep full edition coverage for T06. Review phone, tablet and desktop layout at about 360, 800 and 1440 CSS pixels, including keyboard scrolling and light/dark themes. T06 also checks the 290 CSS pixel narrow case used for C# V2.
5. Publish in order, **T01 → T02 → T02S → T02SR → T03 modules → T04 modules → T05 → T06**. Each assignment gets its own validation record, commit and authorized dev deployment. Use the GitHub Actions Azure Static Web Apps workflow triggered by the dev push and record the initiation for the matching commit. Stop at workflow initiation and follow the active assignment for any later verification. Do not batch work from later assignments into the current dev push. The independent knowledge refresh is outside the deployment gate.

## Incompatible requirements

React V2 uses the shared numbered example jumps and Back to Lesson control. One numbered exercise set per subsection uses the current exercise panel, with individually titled reference solutions in the example collection. Use the shared responsive visual contract.
