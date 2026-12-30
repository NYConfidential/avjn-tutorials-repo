# P01 — Consolidated Technical Audit Report

**Project:** Software Development · ChatGPT Tutorial  
**Audit baseline:** `dev` at `c31ec0e8e96d12792404b66a9210c7976c302f25`  
**Status:** P01 audit and consolidation complete. Technical lead approval pending. P02 is gated on that approval.

## 1. Executive summary

**The current application can support a substantially more advanced ChatGPT course through its existing JSON contracts.** It supports multi-section instruction, code and expected output, exercises, topic-level quizzes, and interview answers with follow-ups. The current corpus covers 36 modules, but its median subsection explanation is 49 words and its assessment content uses a narrow subset of the available features.

The recommended approach is one representative, content-only pilot after approval. Use the pilot to measure long-form readability and search performance and to test how the proposed curriculum affects bookmarks and assessment progress. Preserve the deployed course during preview. A substantially reorganized edition is a candidate for its own tutorial ID.

References labeled **F** are verified observations from the P01 baseline. **A** identifies assumptions or unverified conditions. **R** identifies actionable recommendations. Paths in this report are repository-relative unless stated otherwise.

## 2. Repository and local source code access verification

| ID | Verified evidence or limitation |
|---|---|
| F01 | Read access verified at `W:\_DEVELOPMENT\IT Tutorial\avjn-tutorials-repo`. The checkout was on `dev` at the baseline commit above, matching the local `origin/dev` tracking reference. The Git remote identifies `NYConfidential/avjn-tutorials-repo`. |
| F02 | The GitHub connector read `dev`. Blob hashes matched the local copies of `avjn-tutorials/package.json`, `avjn-tutorials/src/app/tutorials.json`, `avjn-tutorials/public/content/chatgpt/curriculum.json` and `avjn-tutorials/public/content/chatgpt/lessons/module-35.json`. The shell's `git ls-remote origin refs/heads/dev` failed to resolve `github.com`. The live remote commit and full-tree parity remain unverified. |
| F03 | Four pre-existing staged deletions appeared in both the initial and final status: `avjn-tutorials/br-290.png`, `avjn-tutorials/br-295.png`, `avjn-tutorials/br0-290.png` and `avjn-tutorials/br0-295.png`. P01 and this consolidation made no application, content, Git index, or GitHub changes, and created no commits. |

P01 parsed the corpus, reviewed representative instructional and assessment text, traced the source and release paths, and ran the repository content validator. Build, browser, live site, and citation freshness checks were outside the completed verification scope. This consolidation uses the audit evidence already collected.

## 3. Existing ChatGPT curriculum analysis

**F04 — Inventory and organization.** `avjn-tutorials/public/content/chatgpt/` contains 111 JSON files: 36 each in `lessons/`, `quizzes/` and `interview/`, plus `curriculum.json`, `descriptions.json` and `types.json`. The outline has 36 modules, 74 lessons and 84 topics. The content adds 84 sections and 252 subsections. Each topic has one section and three subsections. One subsection is marked `basic`.

The current scope includes product and reasoning fundamentals, prompts, context, memory, projects, files, connectors, GitHub, Codex, Work and computer use, engineering delivery workflows, custom GPTs, skills, MCP, agents, automations, API integration, structured outputs, retrieval, security, performance, production systems, and a C#/.NET/React case study. The checked-in 36-module tree is the audit baseline. The proposed replacement outline remains an architectural decision.

## 4. Lesson, quiz and interview content analysis

| ID | Material | Verified evidence |
|---|---|---|
| F05 | Lesson prose | Subsection explanations range from 14 to 105 whitespace-delimited words, with a median of 49. The corpus has 256 examples: 252 `text`, two `json`, one `csharp` and one `typescript`. Zero examples are marked runnable. All subsection-level `quiz` arrays are empty. Assessments are provided separately at topic level. |
| F06 | Quizzes | 84 topic quizzes contain 504 questions, split evenly between `single` and `bug`. The corpus has 248 repeated prompt occurrences beyond the first occurrence of each distinct prompt. Every question has at least one review ID. In `quizzes/module-01.json`, `1-quiz-1-q1` and `1-quiz-1-q2` test the same repository-verification decision. The `bug` question presents a prose mistake in its `code` field. |
| F07 | Interviews | 420 questions have review IDs. All 420 `followUps` arrays are empty and no question supplies the optional code example. The phrase “I would record the observed result” appears in 39 answers. Sampled later modules contain design review questions about call correlation, idempotency, evaluation and incident response. |
| F08 | Sources | All 252 subsections have citations covering 32 distinct lesson URLs. Some are broad documentation or help landing pages. The `descriptions.json` and `types.json` sidecars both contain empty objects. |

## 5. JSON schemas and TypeScript interfaces

The following contracts describe the authored JSON and its TypeScript representation. `avjn-tutorials/docs/CONTENT-GUIDE.md` documents the authoring conventions. `avjn-tutorials/scripts/validate-content.cjs` enforces structural rules, including hierarchy, parent and child IDs, lesson goals, exercise shape and topic practice associations. `avjn-tutorials/scripts/check-refs.mjs` checks prose cross-references.

| JSON path under `avjn-tutorials/public/content/chatgpt/` | Contract |
|---|---|
| `curriculum.json` | `Curriculum` has `version`, `title` and `modules`. Modules have `id`, `order`, `title`, `lessons`, nullable `contentFile`, and optional `quizFile`, `interviewFile`, `topicPractice`, `outlineOnly` and `checked`. Lesson and topic records have IDs, order and title. The outline ends at topic level and its IDs must align with the corresponding content tree. See `avjn-tutorials/src/types/curriculum.ts`. |
| `lessons/module-NN.json` | `ModuleContent` is the root of a module → lesson → topic → section → subsection tree. Nodes carry `id`, `title`, `level` and `parentId`, null at the root. `BranchNode` contains `children` and can carry `goal`. `SubsectionNode` contains `explanation`, `codeExamples`, `pitfalls`, `exercise`, `quiz` and `sources`, with optional `basic` and `declarations`. `Exercise` contains `prompt`, `starterCode` and `hints`. `CodeExample` contains `title`, `language`, `code` and optional `expectedOutput` and `runnable`. Legacy inline `QuizQuestion` uses `question`, `options` and `answerIndex`. `Source` provides `name`, `url` and `license`. See `avjn-tutorials/src/types/lesson.ts`. |
| `quizzes/module-NN.json` | `QuizFile` contains `moduleId`, `quizzes` and `sources`. Each `Quiz` has `id`, `title`, `description`, `questions` and a `topicId` for topic practice. `AssessmentQuestion` provides `id`, `kind`, `prompt`, `options`, zero-based `correct` indices, `explanation`, `relatedIds` and optional language and code. Kinds are `single`, `multiple`, `trueFalse`, `output` and `bug`. The latter two require code. See `avjn-tutorials/src/types/assessment.ts`. |
| `interview/module-NN.json` | `InterviewFile` contains `moduleId`, `questions` and `sources`. `InterviewQuestion` carries `id`, `question`, `answer`, `keyPoints`, `followUps`, `relatedIds`, `topicId` for topic practice and optional `code` as a `CodeExample`. Each `InterviewFollowUp` has `question` and `answer`. See `avjn-tutorials/src/types/assessment.ts`. |
| `types.json`, `descriptions.json` | Enrichment for declarations and type descriptions. See `avjn-tutorials/src/features/content/typeDefinitions.ts` and `avjn-tutorials/src/features/lessons/typeDescriptions.ts`. |

**F09 — Validation baseline.** `npm run validate:content` reported valid content with zero validator warnings and three unresolved prose cross-references, all in the C# corpus: `M14.L3.T4` in `avjn-tutorials/public/content/csharp/lessons/module-14.json` and `M21.L1.T2` and `M21.L1.T3` in `avjn-tutorials/public/content/csharp/lessons/module-19.json`. These belong to the pre-existing repository baseline.

## 6. Application architecture and content-loading mechanisms

| ID | Area | Code path and behavior |
|---|---|---|
| F10 | Registry and static delivery | `avjn-tutorials/src/app/tutorials.json` registers `chatgpt` with `topicPractice: true`, `staticOnly: true`, and `codeLanguage: "text"`. `apiChosen` in `avjn-tutorials/src/app/data/source.ts` respects the tutorial's static-only setting. `contentUrl` in `avjn-tutorials/src/app/content.ts` resolves assets under Vite's base URL and `content/<tutorial-id>/`. |
| F11 | Loading and caching | `loadCurriculum` in `avjn-tutorials/src/features/curriculum/loadCurriculum.ts` selects static JSON or API. `fetchModuleContent` in `avjn-tutorials/src/features/content/lessonsSlice.ts` loads content and type definitions on demand and caches by module ID. `fetchAssessmentFile` in `avjn-tutorials/src/features/assessments/assessmentsSlice.ts` caches by path. `fetchChosen` in `avjn-tutorials/src/app/data/chosen.ts` routes module-part requests. The shared API adapter in `avjn-tutorials/src/app/data/fromApi.ts` maps filenames such as `lessons/module-02.json` to `lessons/2` and falls back per part on failures or unusable responses, marking module parts with `fromFiles`. Static `fetchJson<T>` casts parsed JSON to the requested type. |
| F12 | React reader | `avjn-tutorials/src/features/curriculum/CurriculumTree.tsx` and `avjn-tutorials/src/features/curriculum/menuTree.ts` combine outline and content nodes. `avjn-tutorials/src/features/lessons/LessonPage.tsx` and `SubsectionView.tsx` render instruction. `avjn-tutorials/src/features/assessments/TopicPractice.tsx`, `SectionPractice.tsx`, `QuizRunner.tsx` and `InterviewPage.tsx` handle assessments. `assessmentNodeId` derives targets such as `<topicId>.quizzes` and `<topicId>.interview`. |
| F13 | Redux and persistence | `avjn-tutorials/src/app/store.ts` registers `curriculum`, `lessons`, `assessments`, `quiz`, `search`, `progress` and `fontSettings` and installs navigation history middleware. `avjn-tutorials/src/features/progress/progressSlice.ts` stores best quiz scores, interview self-ratings, and visibility choices keyed by IDs. `avjn-tutorials/src/features/progress/persistence.ts` writes `<tutorialId>-tutorial:progress:v1` in local storage. `avjn-tutorials/src/features/bookmark/bookmark.ts` separately stores a dotted bookmark target under `<tutorialId>-tutorial:bookmark`. |
| F14 | Search and release | `avjn-tutorials/src/features/search/useMenuSearch.ts` requests every module on opening global search and assessment files for enabled areas. `searchIndex.ts` in the same directory indexes titles, prose, types, code, quiz and interview material. `.github/workflows/deploy.yml` deploys the static site for pull requests and pushes to `dev`, with live tests after a push deploy. `.github/workflows/sync.yml` separately dispatches Azure SQL sync. `database/sync/Sync.cs` applies database changes transactionally, updates fingerprints and restarts the cached API. The static ChatGPT reader does not require this sync. |

## 7. Application dependencies and compatibility requirements

**F15 — Declared frontend dependencies.** `avjn-tutorials/package.json` declares React and React DOM `^19.3.1`, TypeScript `~6.0.3`, Vite `^8.4.3`, Redux Toolkit `^2.16.0`, React Redux `^9.3.2`, Tailwind CSS `^4.3.5` and highlight.js `^11.13.0`. Verification uses ESLint, Prettier, Vitest, React Testing Library and Playwright. The deployment workflow sets Node 22 for the test job. Shared infrastructure includes the ASP.NET controllers in `AvjnTutorials.Api/Controllers/`, Azure SQL tables under `database/content/` and supporting Azure Functions under `api/`.

**Compatibility constraints.** Keep file references, topic ownership, parent relationships, related links and persisted ID semantics consistent. A proposed schema extension needs coordinated changes to the renderer and validator. If enabled for API-backed tutorials, it also needs review of API projections and sync/export mappings. For the static ChatGPT tutorial, a schema-compatible edit needs no new runtime dependency or database release.

## 8. Existing content deficiencies

**F16 — Depth and progression.** The breadth and uniform structure in F04 and the prose and example metrics in F05 support quick orientation. Sampled advanced topics provide fewer worked decisions, failure cases and reproducible checks than their titles imply.

| Exact example | Editorial finding |
|---|---|
| `avjn-tutorials/public/content/chatgpt/lessons/module-04.json` · `4.1.1.1.1` | The duplicate-validation prompt requests a preserved problem-details contract and regression test. A reader must supply the endpoint, failing case, expected response and verification procedure. |
| `avjn-tutorials/public/content/chatgpt/lessons/module-29.json` · `29.1.1.1.1` | The structured-output exercise asks for a severity enum and evidence IDs. A worked schema, consuming code, and invalid-output or refusal cases would make the contract verifiable. |
| `avjn-tutorials/public/content/chatgpt/lessons/module-35.json` · `35.1.1.1.1` | The runbook assistant introduces tenant boundaries, abstention and latency. The subsection does not walk through an implementation or tie the requirements to specific verification evidence. |

**F17 — Assessment and evidence gaps.** F06 and F07 show limited assessment mechanics and many prompts with recurring wording. The interviews do not use follow-ups or optional code to probe whether a reader can handle changed constraints. F08 establishes that references exist. It does not establish that each product-specific claim is attributable to a current, precise source.

## 9. Support for advanced tutorial content

**F18 — Available authoring features.** The tree can carry multiple sections per topic. Existing views support paragraphs, lists, bold, examples with expected output, exercises, pitfalls, citations, multiple-choice assessments, model answers, review links and interview follow-ups. C#, TypeScript, JSON, Bash, YAML, CSS and XML highlighting are registered in `avjn-tutorials/src/features/code/highlight.ts`, with aliases and a plain-text fallback. This is sufficient for a senior-level pilot built around a complete worked workflow and independent verification.

**A01 — Scale remains unmeasured.** P01 established contract and reader capabilities from code. No maximum comfortable lesson length, cold-search benchmark, or representative pilot usability result was measured. Course-wide suitability depends on the approved artifact formats and those measurements.

## 10. Required and recommended application changes

No application change is required for a pilot using the verified contracts. The table identifies conditional work.

| ID | Trigger and recommendation | Verified code basis |
|---|---|---|
| R01 | If the course requires native tables, headings, linked prose, diagrams or structured callouts, introduce explicit rendering support and validate the new content shape. Use the existing subsection structure and code panels for the pilot. | **F19.** `avjn-tutorials/src/features/lessons/RichText.tsx` and `avjn-tutorials/src/features/content/richTextBlocks.ts` support paragraphs, flat lists and bold. Other Markdown constructs lack dedicated rendering. |
| R02 | If lessons require guided labs, evaluate per-exercise language, dedicated hint and solution reveal, and multi-file fixtures. Run examples outside the reader for the pilot and document outputs. | **F20.** `avjn-tutorials/src/features/lessons/SubsectionView.tsx` passes one starter-code string with the tutorial's `text` language. Hints have no dedicated reveal control there. `avjn-tutorials/src/features/code/CodePanel.tsx` displays examples and expected output. The reviewed path does not execute code. |
| R03 | Decide whether discussion should be provider-neutral or offer a tutorial-specific ChatGPT action. | **F21.** `avjn-tutorials/src/features/discuss/DiscussWithClaude.tsx` opens Claude and copies the generated prompt as a fallback, including on ChatGPT tutorial pages. |
| R04 | Measure cold search against projected course size. Consider a prebuilt index or incremental loading if measured latency, transfer or responsiveness requires it. | F14. `avjn-tutorials/scripts/check-budget.mjs` measures gzipped first-screen assets with JS/CSS/HTML limits of 158/22/1 kB. It excludes the on-demand search corpus. |

## 11. Proposed content replacement and migration strategy

1. **R05 — Freeze the approved plan and baseline.** Obtain the curriculum and content standards from UI Dev Chat. Record the known-good revision and inventory existing module, topic, section, subsection, quiz and interview IDs, plus their cross-links. Use an isolated checkout after approval so the current staged changes stay out of the migration.
2. **R06 — Pilot a representative module.** Author a worked example including a failure case, reproducible verification, discriminating quiz distractors, and interview follow-ups. Use the current JSON contracts. Review the pilot in a PR preview before undertaking the full replacement.
3. **R07 — Choose migration semantics before renumbering.** Preserve IDs where the learning target remains equivalent. For substantial reorganization, preview under a separate tutorial ID and map equivalent targets explicitly. Keep unmatched progress associated with the legacy tutorial. Release outline pointers, lesson trees and assessment files as a coherent set.
4. **R08 — Gate the rollout.** Run content and reference checks, lint and formatting checks as applicable, typecheck/build, and targeted unit and browser checks. Smoke-test old and new deep links, bookmarks, quiz scores, interview ratings, review links, static delivery, cold search and narrow-screen readability. Obtain independent review before the `dev` merge, since live tests run after production deployment. Record the existing C# reference baseline separately.
5. **R09 — Prepare rollback.** Preserve a known-good Git reference and a route to the legacy course. Verify preview and production in static mode at cutover. Keep database sync separate unless the delivery model changes. A future API rollout needs explicit parity, cache and rollback verification.

## 12. Technical risks and limitations

| Risk | Exposure, status and control |
|---|---|
| ID collisions or stale links | **High.** Reusing a dotted ID or assessment ID can silently bind old user state to different material. Removing IDs can leave dead links. F12–F13 support the mechanism. Apply R07 and test saved legacy state. |
| Search load and rendering cost | **High uncertainty.** The existing 108 module JSON files total 1,840,787 bytes uncompressed. Search can request all of them with both assessment areas enabled. Load varies by selected search areas, caches and compression. Apply R04. |
| Deployment sequencing | **Medium.** A `dev` push deploys before live tests finish. A failed test can leave a bad revision live. Apply R08–R09. |
| Static and API divergence | **Conditional.** The ChatGPT tutorial is currently static-only. If enabled on the API later, independently deployed files, database parts, and API caching can produce stale or mixed content. Review per-part fallbacks and sync behavior at that point. |
| Structural validity versus instructional quality | **High editorial risk.** Current structural validation passes despite the patterns documented in F05–F08. Treat exact product behavior, evidence and reproducibility as review criteria. |
| Verification boundaries | **A02.** Full remote parity, browser behavior, installed dependency compatibility, production behavior and source freshness were not verified in P01. The report describes checked-in code and static content. |

## 13. Recommendations and outstanding decisions

| Decision owner | Decision | Supporting recommendations |
|---|---|---|
| Technical lead and UI Dev Chat | Approve the final curriculum, choose the pilot topic, and define the evidence required for senior-level content. | R05–R06 |
| Technical lead | Choose in-place compatibility or a separate tutorial ID, and decide which links or progress records warrant migration. | R07 |
| Technical lead and implementation owner | Decide whether rich content, exercise interaction or provider-specific discussion is a release requirement. Use pilot evidence for renderer and search changes. | R01–R04 |
| Technical lead and release owner | Approve the preview gates, rollback reference, legacy availability and any future change to static-only delivery. | R08–R09 |

**R10 — Editorial review standard.** Require an explicit objective, realistic prerequisites, version or environment constraints where relevant, a worked implementation, observable success criteria, failure cases and precise references. Vary assessment design and use interview follow-ups for trade-offs. Treat coverage, instructional depth and source freshness as independent review dimensions.

## 14. P01 acceptance criteria and completion status

| Criterion | Status |
|---|---|
| Verify local repository access and check GitHub evidence | Complete with the remote verification limit in F02. |
| Inspect curriculum and analyze lessons, quizzes and interviews | Complete. Full-corpus inventory and patterns, plus representative qualitative review. |
| Document JSON contracts, TypeScript interfaces, loading, React, Redux and dependencies | Complete. Sections 5–7. |
| Identify deficiencies, evaluate advanced content support, and propose technical changes and migration | Complete. Sections 8–13. Scale and UX remain pilot questions. |
| Preserve existing reports and keep audit read-only | Complete. This Markdown report is a separate artifact. Existing reports and repository state were preserved. |
| Technical lead review and approval | **Pending. P02 has not begun.** |

## 15. Source file references

Use the local baseline commit in section 2 to anchor repository-relative paths. Remote links provide convenient entry points and follow the moving `dev` branch.

| Source group | Exact paths or entry point |
|---|---|
| Repository and corpus | [GitHub repository](https://github.com/NYConfidential/avjn-tutorials-repo) · [ChatGPT content directory on dev](https://github.com/NYConfidential/avjn-tutorials-repo/tree/dev/avjn-tutorials/public/content/chatgpt) |
| Authoring and checks | `avjn-tutorials/docs/CONTENT-GUIDE.md`, `avjn-tutorials/scripts/validate-content.cjs`, `avjn-tutorials/scripts/check-refs.mjs`, `avjn-tutorials/scripts/check-budget.mjs`, `avjn-tutorials/package.json` |
| Schema and loading | `avjn-tutorials/src/types/curriculum.ts`, `avjn-tutorials/src/types/lesson.ts`, `avjn-tutorials/src/types/assessment.ts`, `avjn-tutorials/src/app/tutorials.json`, `avjn-tutorials/src/app/data/json.ts`, `avjn-tutorials/src/app/data/api.ts` and the loaders listed in section 6 |
| Reading and assessments | `avjn-tutorials/src/App.tsx`, `avjn-tutorials/src/features/lessons/LessonPage.tsx`, `avjn-tutorials/src/features/lessons/SubsectionView.tsx`, `avjn-tutorials/src/features/assessments/AssessmentPage.tsx`, `avjn-tutorials/src/features/assessments/QuizzesPage.tsx` and the practice components in section 6 |
| Search and test coverage | `avjn-tutorials/src/features/search/useMenuSearch.ts`, `avjn-tutorials/src/features/search/searchIndex.ts`, `avjn-tutorials/tests/e2e/navigation.spec.ts`, `avjn-tutorials/tests/e2e/search.spec.ts`, `avjn-tutorials/tests/e2e/loadFailed.spec.ts`, `avjn-tutorials/tests/e2e/sources.spec.ts` |
| Deployment and database | `.github/workflows/deploy.yml`, `.github/workflows/sync.yml`, `database/sync/Sync.cs`, `AvjnTutorials.Api/Controllers/CurriculumController.cs`, `AvjnTutorials.Api/Controllers/LessonsController.cs`, `AvjnTutorials.Api/Controllers/QuizzesController.cs`, `AvjnTutorials.Api/Controllers/InterviewController.cs` |

