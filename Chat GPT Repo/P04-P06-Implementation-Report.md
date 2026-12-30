# P04–P06 — ChatGPT Advanced Tutorial implementation and validation

## Review snapshot

- Repository: [NYConfidential/avjn-tutorials-repo](https://github.com/NYConfidential/avjn-tutorials-repo).
- Review branch: [chatgpt-tutorial-v2](https://github.com/NYConfidential/avjn-tutorials-repo/tree/chatgpt-tutorial-v2).
- Audit baseline: `c31ec0e8e96d12792404b66a9210c7976c302f25`.
- Branch base: `9e83004764ea16da7cfe867bbeb1c8c845d383e4` on `dev`, including the shared P01 audit and upstream CSS and tool configuration changes.
- Content commit: [f9bd170](https://github.com/NYConfidential/avjn-tutorials-repo/commit/f9bd170f87d41e9419294901516b37c682ff5ccd). The subsequent commit adds this report.
- The feature diff contains no deletions. The four legacy PNG deletions had landed on upstream `dev` by the time of publication and are absent from the feature diff. The legacy content, P01 report, schemas, rendering code and workflow definitions are preserved.

## P04 — Curriculum

[Complete curriculum](P03-Complete-Curriculum.md) lists the approved 24 modules in sequence, with prerequisites and the new five-level hierarchy. The tree contains **24 modules, 28 lessons, 52 topics, 56 sections and 112 subsections**. M03 is implemented. Each of the other 23 modules has its full title tree and the existing `outlineOnly` flag. Its instructional fields remain empty and it has no assessment files.

## P05 — Reference module

The [M03 lesson file](../avjn-tutorials/public/content/chatgpt-v2/lessons/module-03.json) contains **2 lessons, 4 topics, 6 sections and 11 subsections**, with 2,636 words of explanations, 11 examples, 11 exercises with hints and 11 source lists. The module covers Chat, Work and Codex, effort selection, local and cloud execution, GitHub, project context, browser and terminal evidence, permission and approval boundaries, parallel sessions, troubleshooting and revision-pinned delivery. The lab applies the workflow to the IT Tutorial reader.

The [quiz file](../avjn-tutorials/public/content/chatgpt-v2/quizzes/module-03.json) provides 4 topic quizzes and 35 questions across all five supported question kinds. The [interview file](../avjn-tutorials/public/content/chatgpt-v2/interview/module-03.json) contains 11 questions, each with an answer, key points, a follow-up with an answer, and a related learning target.

### Files in the review diff

| Change | Path |
| --- | --- |
| Approved standards and curriculum | `Chat GPT Repo/P02-Tutorial-Quality-Standards.md` and `Chat GPT Repo/P03-Complete-Curriculum.md` |
| Validation and handoff | `Chat GPT Repo/P04-P06-Implementation-Report.md` |
| New static edition | `avjn-tutorials/public/content/chatgpt-v2/` has 29 files: the outline, two empty sidecars, 24 lesson files, and the M03 quiz and interview files |
| Reader entry | `avjn-tutorials/src/app/tutorials.json` adds a single static, topic-practice registry entry for `chatgpt-v2` |

The separate tutorial ID keeps local bookmarks, quiz scores and interview ratings scoped to their respective editions. It provides a reviewable replacement without reusing legacy state for different targets.

## P06 — Validation

| Check | Result |
| --- | --- |
| Content contracts, hierarchy, IDs and assessment associations | Passed using `npm run validate:content`. No structural errors. The 25 warnings are expected: 23 title-only modules and two aggregate notices for their absent quiz and interview files. |
| Prose cross-references | 392 resolved. The same three pre-existing C# references remain unresolved: `M14.L3.T4`, `M21.L1.T2` and `M21.L1.T3`. See the [P01 audit](P01-Technical-Audit-Consolidated.md). |
| Type checking and production build | Passed using `npm run build`, including `tsc -b` and the Vite production build. The build used the candidate content and the current upstream application CSS. |
| Targeted tests | 26 tests passed across six Vitest files covering tutorial registration, search indexing, progress persistence, bookmarks, quiz and interview UI. |
| Chromium rendering, navigation and search | Passed for the M03 topic and global search for the reference lab. A real headless Chromium session used the production build through request fixtures. Direct loopback requests timed out within the available browser environment. This verifies the app in the browser and leaves real network and deployment behavior unverified. |
| Bookmark and quiz persistence | Passed. Saved a bookmark through the reader, reloaded and found the persisted target. Completed the seven-question reference topic quiz and confirmed that the 7/7 best score was visible after reload. |
| Follow-ups, interview persistence, responsive rendering and legacy state | Passed in Chromium. Revealed the interview answer and follow-ups, rated the answer, then reopened the panel after reload and confirmed the saved rating. The lab rendered at 390, 768 and 1440 CSS pixels. The legacy edition rendered and had no review-edition progress. No uncaught page errors were observed. |
| P02 editorial check | Checked audience and scope, worked scenarios, exercise criteria, claim attribution, assessment variety and follow-ups. The source-based review and local tests do not establish live availability on every OpenAI plan or workspace. Independent technical lead review remains the generation gate. |

## Verified sources and version awareness

OpenAI documentation was consulted to verify current terminology and documented capabilities. The applicable plan, workspace, platform, resource connection and authorization can differ across sessions. The examples use observed evidence and avoid promising availability for a particular account.

- [Bringing Chat and Work together](https://help.openai.com/en/articles/20001733), [agentic tools in ChatGPT](https://help.openai.com/en/articles/20001275), and [desktop navigation](https://help.openai.com/en/articles/20001276).
- [Choosing a model](https://help.openai.com/en/articles/20001354), [Codex plans and controls](https://help.openai.com/en/articles/11369540), and [OpenAI admin training on local and cloud capability](https://developers.openai.com/training/courses/admin/admin-work).
- [Projects](https://help.openai.com/en/articles/10169521), [GitHub integration](https://help.openai.com/en/articles/11145903), [cloud browser](https://help.openai.com/en/articles/20001280), and [desktop browser](https://help.openai.com/en/articles/20001277).
- [Codex prompting guidance](https://developers.openai.com/cookbook/examples/codex/prompting/readme), [plugins](https://help.openai.com/en/articles/20001256), [deep research](https://help.openai.com/en/articles/10500283), [custom GPT migration](https://help.openai.com/en/articles/20001519) and [skills](https://help.openai.com/en/articles/20001066).

## Compatibility limits and decisions for review

The shared reader renders paragraphs, lists and bold, plus separate code and assessment panels. It has no native lesson-diagram format or interactive lab runtime. The M03 exercise commands run outside the reader. The shared discuss action remains provider-specific. There is no automatic migration of legacy progress into `chatgpt-v2`. Decide whether a later cutover needs explicit mappings, rich content support or a new discussion action.

Global search runs across the available outline and content. The current review measures functionality with M03 and the outline. It does not establish the load or indexing budget for 24 fully authored modules. Before expanding, the technical lead should review the hierarchy, the balance of technical depth in M03, its sources and assessments, and the edition identity. Generate the remaining modules only after that approval. This review branch does not merge or deploy the work.
