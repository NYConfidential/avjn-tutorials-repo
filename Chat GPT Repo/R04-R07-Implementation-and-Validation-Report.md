# R04–R07 · Implementation and validation report

## First review batch

The independent static tutorial ID is chatgpt-v3. The implementation appends a catalog entry, uses the existing curriculum and assessment contracts, and provides the reader's type and description dictionaries. The original ChatGPT and V2 files, default selection and persistence implementation are outside this diff.

The working hierarchy has 16 modules, 24 lessons, 40 topics, 43 sections and 44 subsections. Module 1 implements four subsections, four examples, four exercises, twelve quiz questions and four interviews with follow-up answers. Fifteen modules are explicitly outline-only in the reader. References appear at the subsection or assessment level. Interactive ChatGPT and Codex procedures are grounded in product documentation. An authenticated product walk-through has yet to be performed.

The executable lab under avjn-tutorials/public/content/chatgpt-v3/labs exercises a clean Git checkout, a mismatched expected revision, and a dirty checkout in disposable repositories. It does not require an account or network. Interactive exercises and example outputs that depend on a learner's account are separate from this executed lab.

## Reader presentation

The tagged hierarchy provides headings. The built-in prose renderer recognizes paragraphs, bullets, numbered sequences and bold emphasis. Existing components provide code examples, expected output, pitfalls and source boxes. Semantic inline code, responsive content tables, diagrams and dedicated editorial callouts are reader gaps. Preserve accessible equivalents in the app and propose a bounded reader enhancement if these elements cannot be represented effectively. Tables remain available in the coordination documents. A substantial shared-reader change requires separate authorization.

## Release and rollback

R08 awaits Viktor's explicit approval. The deployment workflow targets pushes and pull requests into dev, so keep review on the feature ref. Final verification must run concurrently against dated authoritative sources and against the final candidate and a clean integration rehearsal on current dev. Rehearse reverting the V3 registration and V3-only content commits. Existing editions and their state require no migration. Obtain an approved release and rollback revision before any deployment.

## First batch evidence

Reviewed local code/content revision · da60ca05ada8976d03a0ff723ba535052424ad5f. Baseline · 1d94814879c7972646e073b0f671271211dc36ee, which is the assignment only on top of dev 79fe36e719b13b5f924d4039f7e54787d2312ed5. The report is a subsequent documentation checkpoint. The tested files were the same as in the local revision. Environment · Linux, Node.js 24.24.0, npm 11.21.3, Git 2.56.1, Chromium 158.0.8127.0.

| Check | Batch evidence | Prior baseline evidence |
| --- | --- | --- |
| npm ci | Pass, 355 packages installed in the isolated checkout | Same lockfile |
| npm run lint | Pass | Pass |
| npm run prettier:check | Fails on the inherited V2 advanced-fixtures.mjs file. Edited files pass a targeted Prettier check. | Same file fails |
| npm run validate:content | Pass. Intentional outline warnings for 15 pending modules and their pending assessments. | Pass. The same three existing broken C# reference messages in modules 14 and 19 |
| npm run typecheck and npm run typecheck:tests | Pass | Pass |
| npm run build | Pass | Pass |
| npm run check:budget | Pass, 158.4 kB first-screen JS and 22.0 kB CSS | Pass, 158.3 kB JS and 22.0 kB CSS |
| Node/Git lab | Syntax check and three built-in assertions passed | V3 lab not present |
| Targeted production-build Playwright | 12 passed across phone-290, phone-360, tablet and desktop, using local preview and stubbed external calls | F08 implementation already present. First full baseline command pointed at a Chromium launcher without its binary and could not exercise the browser suite. |

Run the browser verification with PLAYWRIGHT_CHROMIUM pointing at a working browser. Use npm run test:e2e -- tests/e2e/chatgptV3.spec.ts tests/e2e/responsiveAssessment.spec.ts --workers=2 --timeout=90000. The deployed app was outside this run. Representative V3 route · /?tutorial=chatgpt-v3#/1.1.1. The browser checks exercise catalog visibility, deep linking, numbered prose, emphasis, opening an example, finding text with page search, and returning to V2 without V3 content. They also exercise F08 resize, keyboard, touch and legacy/V2 interview rating persistence. The initial V3 check exposed missing empty type and description resources. The dictionaries follow the existing loader contract and the final focused run passed.

Lead review of the entire corpus, live verification of account settings, full browser suites on the final release candidate, full-corpus search performance, first-screen stylesheet headroom, integration rehearsal and independent editorial review remain open.

The first batch full Vitest run returned 837 passed, 1 failed. The failure is the inherited TopicPractice dialog test expecting “About counting.” The original baseline returned 836 passed and 2 failed; it also had a HeaderColorPicker test timeout that did not recur in the candidate. The baseline used default workers and the candidate used four workers. These observations do not establish an application fix for the timeout. No tutorial outside V3 and no rendering, assessment or persistence implementation was changed in the batch.

Publication candidate · fd1f4ca799eb87d3b0f9d4babef4b3ee17ff1528. Its Git tree ceb7bf42d7ee50511d287d151adf496a9023dc38 matches the locally tested tree byte for byte. The GitHub commit has separate author metadata. The checkpoint that contains this report adds only coordination documentation.

## Second batch · Conversation, Memory and Context Engineering

Local reviewed revision · b51dae35dff62c17deaf56c33362eb36c419af0e. GitHub implementation revision · 423de00a7ad90179a8d4b5e352b0499131bf7628. Both commits name tree 6dcdeaecfcfbbb6f17e4a2709a18beb9d7942f1e. A subsequent documentation commit adds this checkpoint.

The batch implements three subsections and exercises, eighteen quiz questions, six interviews and a fixture lab. It updates current memory, personalization and project settings with canonical OpenAI sources. The explanations distinguish changing personalization, removing underlying sources, and verifying observable behavior. Authenticated ChatGPT exercises remain instructions to execute in an eligible workspace.

- Content validation and reference checking passed. After rewriting a phrase parsed as a reference, the same three baseline C# reference messages remained. Fourteen outline-only modules still produce the expected pending-content warnings.
- Lint, application and test type checking, production build and budget checks passed. Global Prettier still reports the inherited V2 lab file.
- Five targeted Vitest suites passed, 22 tests total. The full unit baseline result remains as recorded for the first batch.
- Eight focused browser checks passed, with V3 lesson and search regression plus a correct Module 2 quiz response and an interview answer shown on both phone profiles, tablet and desktop. Representative route · /?tutorial=chatgpt-v3#/2.2.1. The tested assessment and UI content matches the candidate. A later prose-only adjustment removed the spurious cross-reference and was separately checked with content validation and production build.
- The Node.js lab passed syntax check and all four self-test cases. The example JSON run separately returned observedExpected true and observedOther false.
- A Git merge-tree rehearsal against the verified dev base produced the candidate tree without conflicts. This early ancestry check does not cover final-candidate integration or deployment.

The cumulative course has seven authored subsections, seven examples and exercises, 30 quiz questions, ten interviews and two locally executed fixture labs. The remaining 14 modules are outlines. No shared reader code, existing tutorial content or production workflow changed in the second batch.

## Third batch · Research, Files and Interactive Tools

Local reviewed revision · 859768e4b57ac515a0d36bb715082451be3dff66. GitHub implementation revision · 63bc41559a0127b1b9d9a17b3059b74db6f90d5e. Shared tree · b815603c8b208caead64cde5a566e54003d2e094. The browser test logic ran unchanged by the final lint-only whitespace fixes. The report and progress commit follows the implementation commit.

The batch adds four subsections, four examples and exercises, 18 quiz questions and four interviews. The artifact lab checks specific record identity, integer-cent mismatches and duplicate rejection. The negative CLI example exited 2 with missing B, extra C and changed cents for A despite equal totals. The three self-test cases and syntax check passed. Research, browser and native Computer Use exercises require the documented account and OS features. They use disposable, bounded scenarios and remain unrun against authenticated accounts.

Lint passed after correcting six new whitespace findings. Changed-file Prettier, content validation with expected outline warnings, both type checks, production build and budget passed. Repository-wide Prettier still flags the inherited V2 fixture. The content validator still reports the three existing C# cross-references and no new broken references. The 12 focused V3 browser tests passed across both phone profiles, tablet and desktop. The new case at /?tutorial=chatgpt-v3#/3.1.2 opens the example, verifies its command and answers a quiz question. F08 passed in the earlier batch. No shared app code was changed in this batch.

Across the first three review batches, V3 now has 11 authored subsections, 11 examples and exercises, 48 quiz questions, 14 interviews and three locally executed labs. Thirteen modules remain outline-only. Full-course editorial review and the complete release validation suite remain pending. No release operation was initiated.

## Fourth batch · Custom GPTs, Connected Apps and Skills

Local reviewed revision · 916ea8df9ef09eaa361b572c216a3464f983bbd6. GitHub implementation revision · f57e95784ce868df04d613f210fd7c358a550909. Identical code and content tree · ab164f7d8d4f5b8afb87ab85468b97b944c3e248.

The authored module covers GPT eligibility and review, a separate Enterprise migration and action parity subsection, GitHub connection and authorization, and reusable skills. It adds four subsections, four examples and exercises, 18 quiz questions and four interviews. This adds one capability, one section and one subsection to the working hierarchy.

The release-evidence skill lab passed four deterministic self-test fixtures. Running the included evidence JSON yielded readyForReview false and one blocked check, as expected. No live activation, connection or remote write was part of this test. Lint, content structure, both type checks, build and budget passed. Global Prettier still identifies the unchanged V2 fixture. The validator still reports three existing C# reference messages and the expected pending-outline warnings.

All 16 focused Chromium tests passed across the configured phone, tablet and desktop profiles. The new case at /?tutorial=chatgpt-v3#/4.1.1.2.1 confirms the migration subsection and opens the quiz filtered to that subsection. The cumulative progress is 15 authored subsections, 66 quiz questions, 18 interviews and four fixture labs. Twelve modules remain pending. No merge, production deployment or third-party release occurred.

## Fifth batch · Codex Clients, Configuration and Permissions

Local reviewed revision · 0f0cdc3d83610dafc2d9a830a9100b8046164bed. GitHub implementation revision · 0f9cf0d4829398eb2abe086d0494bd0ee86d6771. Identical tree · 4dff6a5b154ec913dd91e8c49092d2cc3ef9ed27.

The module adds four subsections, four examples and exercises, 24 quiz questions and four interviews. It connects installation and auth verification, CLI/TUI differences, profiles and precedence, scoped instructions, and sandbox and approval diagnostics. The Python 3 TOML parser accepted the profile snippet. The independently installed Codex CLI 0.180.0 produced version, local help and static execpolicy output without paid model calls. The tested rule outcomes were allow, forbidden and unmatched; all printed successful evaluator process statuses. No supplied fixture command was executed. This teaching evidence is static and does not verify runtime policies or authenticated inference.

Lint, both type checks, content validation, build and budget passed. Global Prettier still identifies the existing V2 fixture. The content check shows the same three C# reference warnings and the expected pending outlines. All 20 focused Chromium checks passed. The added route /?tutorial=chatgpt-v3#/5.2.2 verifies the rules lesson heading and opens its lab example at 290, 360, 800 and 1440 pixels. F08 evidence remains from the first batch. The full release suite awaits the complete candidate.

V3 now contains 19 authored subsections, 90 quiz questions, 22 interviews and five locally executed labs. Eleven modules remain outline-only. Workspace policy and account exercises are documented for authorized learners and have not been run in the production workspace.

## Sixth batch · Codex Environments and Repository Engineering

Reviewed local revision · 9b560d652ef8e34a0abd3ff079be9ace3d1cbec8. GitHub implementation revision · a814d80f94406bfbe79ddf9899080698808b5131. Identical tree · 7be1a05398e32092e79bdc1b594472f763ae1eaf.

Three subsections cover manual and managed worktrees, current Cloud publication and setup, and independent CI and code review evidence. The batch adds 18 quiz questions, three interviews and a disposable linked-worktree lab. The lab passed four checks covering branch ownership, independent working files and status, shared refs without a primary HEAD change, and clean removal retaining the candidate ref. The example made no external writes. The authenticated Cloud environment exercise is provided as an operating procedure for an eligible learner.

Application/test type checks, content validation, production build and budget passed. Lint passed after correcting test whitespace. Global Prettier still reports the existing V2 fixture. The initial Playwright run exercised the previous 20 V3 tests successfully. The new worktree quiz case had two timeout failures due to expecting six questions on a topic whose two sections supply twelve. After correcting the test's expected count, its four production-build browser variants passed. Representative route · /?tutorial=chatgpt-v3#/6.1.1. The final correction changed an expectation in the test only.

The cumulative course has 22 authored subsections, 108 quiz questions, 25 interviews and six runnable fixture labs. Ten modules remain outline-only. Complete R07 and release-time integration validation remain open.
