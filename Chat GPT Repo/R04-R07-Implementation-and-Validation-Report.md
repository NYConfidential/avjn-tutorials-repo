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
