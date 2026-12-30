# ChatGPT Advanced Tutorial V3 — Complete Work Assignment

**Authority:** Viktor, project owner  
**Repository:** https://github.com/NYConfidential/avjn-tutorials-repo  
**Target branch:** `chatgpt-tutorial-v3`  
**Scope:** Entire curriculum; R01–R07 authorized. R08 requires explicit release approval.

This document supersedes all earlier V3 reconstruction, formatting and reporting instructions. Execute it as one assignment. Do not require Viktor to repost individual instructions or approve routine intermediate steps.

## 1. Objective and benchmarks

Reconstruct the entire ChatGPT Advanced Tutorial, not just M03 or Codex. V2 remains insufficient in technical coverage, instructional depth and visual presentation. Create a comprehensive technical book for an experienced software engineer learning to understand, configure, operate, extend and integrate ChatGPT and associated technologies.

- **Coverage:** Official OpenAI documentation is the foundation, not a collection of citations appended after writing.
- **Depth:** Professional software engineering reference, with substantive explanations of mechanisms and implementation.
- **Presentation:** Professionally edited technical books, such as O'Reilly publications, as a readability benchmark; use original writing, not copied book material.
- **Practical value:** Realistic, reproducible engineering scenarios and meaningful assessments.

Viktor evaluates clarity and usefulness and authorizes release. The implementation and review agents are responsible for identifying missing capabilities; do not expect a learner to discover the omissions.

## 2. Execution phases and authority

| Phase | Deliverable |
|---|---|
| R01 | Comprehensive official documentation inventory |
| R02 | Existing curriculum coverage and gap analysis |
| R03 | Complete curriculum redesign |
| R04 | Detailed instructional content |
| R05 | Practical examples and executable labs |
| R06 | Quizzes and senior-level interview questions |
| R07 | Technical, editorial and visual validation |
| R08 | Integration and deployment — explicit Viktor approval required |

Execute R01–R07 in manageable internal batches without routine approval gates. Continue from research to design to implementation and validation as capabilities and scope permit. Pause only for genuine blockers, destructive operations, substantial shared-application architectural changes requiring authorization, or final release approval. Do not imply background execution or guaranteed completion beyond the active session; checkpoint and provide an exact resume instruction if interrupted by usage or execution limits. Prioritize actual deliverables over status narration.

## 3. Authoritative documentation research

Systematically discover relevant official documentation, subordinate articles, configuration and command references, API specifications, migration notices and release notes. Verify the following starting URLs and follow canonical replacements where necessary:

- https://learn.chatgpt.com/docs/llms.txt
- https://help.openai.com/
- https://developers.openai.com/llms.txt
- https://developers.openai.com/api/llms.txt
- https://developers.openai.com/plugins/llms.txt
- https://developers.openai.com/cookbook/llms.txt

Use authoritative protocol and platform documentation where relevant (MCP, Microsoft .NET, GitHub, React, etc.). Record source URLs, access dates, version or revision when available, applicability, plan/platform/workspace dependencies, and conflicting or inaccessible sources. Do not infer undocumented proprietary internals or fabricate availability. Distinguish current features from deprecated or migrated features.

Create a capability-level inventory and coverage matrix with stable capability IDs, source and section, product/environment, version/plan/permission dependencies, existing curriculum location, coverage status, proposed location, required depth, and verification evidence. Classify coverage as complete, partial, missing, outdated, intentionally excluded with justification, or unverified. A passing mention is not coverage. Inventory indexes are discovery tools, not proof that subordinate documentation was reviewed. Record scope boundaries and unresolved sources explicitly.

## 4. Curriculum architecture

Derive the hierarchy from documented capabilities and learning objectives. Do not preserve the 24-module V2 layout or impose a predetermined count of modules, lessons, topics, sections or subsections. Use the existing five-level structure: **Module → Lesson → Topic → Section → Subsection**. Establish prerequisites and a coherent learning progression. Give substantial technologies independent coverage as warranted; avoid artificial fragmentation, overlap and generic filler. Preserve valuable content only after verifying accuracy and depth.

Minimum research scope (not a fixed module list):

- ChatGPT architecture, ecosystem, interface, operating procedures, settings, models, reasoning and inference.
- Conversations, context management, memory, personalization, projects, instructions, knowledge sources and collaboration.
- Work, Codex, desktop, CLI, IDE, local and cloud execution environments, browser and computer use.
- Prompt engineering, context engineering, files, documents, artifacts, research, plugins, connected apps, plugin development, skills and extensibility.
- GitHub, repository management, software development workflows, agents, Dots, automation and orchestration.
- OpenAI API, SDKs, structured outputs, function calling, streaming, multimodal capabilities, embeddings, retrieval and RAG, MCP.
- Enterprise administration, security, privacy, governance, reliability, evaluation, optimization and practical enterprise projects.

Discover additional relevant capabilities through the official documentation. For Codex, for example, inventory installation/authentication, CLI flags and interactive commands, configuration and profiles, models and reasoning, instruction precedence and AGENTS.md, sandbox and approvals, command rules, skills, MCP, Git/worktrees, cloud environments, automation, subagents, programmatic interfaces and App Server where applicable, troubleshooting and governance. Apply the same research rigor to every technology. Avoid arbitrary lesson counts.

## 5. Instructional depth

For each applicable capability teach:

1. What it is and the problems it solves.
2. How it works, including documented architecture and mechanisms.
3. Installation, enablement, authentication and configuration.
4. Settings, parameters, commands and their meanings.
5. Actual operating procedures and expected results.
6. Integration into professional development workflows.
7. Alternatives, trade-offs and limitations.
8. Failure modes, diagnostics and troubleshooting.
9. Security, permissions and operational boundaries.
10. Verification of correct behavior.

Use detailed explanations, not introductory summaries or repeated general advice. Length should follow subject complexity, not uniform word quotas. Distinguish documented behavior, observed/tested behavior, engineering recommendations, illustrative examples, environment-dependent capabilities and unverified assumptions. Cite authoritative sources at the relevant passage or subsection; use original explanatory prose and respect copyright.

## 6. Professional technical book presentation

Apply throughout the entire curriculum, not just sample lessons.

- Descriptive headings and subheadings, coherent short paragraphs and logical transitions.
- Bulleted lists for features and characteristics; numbered lists for sequential procedures.
- Selective bold emphasis, inline code for identifiers/commands/paths, consistent indentation and spacing.
- Tables for comparisons, configuration parameters and command references.
- Syntax-highlighted source code and complete configuration examples; separate expected output from code.
- Architecture, workflow and sequence diagrams where they materially clarify the subject.
- Visually distinct notes, tips, warnings, important considerations, troubleshooting and key takeaways.
- Accessible visual hierarchy, readable code, responsive tables/diagrams and adequate contrast.

Avoid walls of text, excessive bolding, generic filler, monotonous structures, gratuitous decoration and lists that replace needed explanations. Inspect the existing renderer and content schema before authoring formatting. Verify actual browser rendering rather than assuming JSON strings support Markdown features. Where current presentation mechanisms cannot express essential book-quality material, document the gap and propose a separately scoped reader enhancement; obtain approval for substantial shared-reader architectural changes. Continue other unblocked work. Validate desktop, tablet and mobile layouts, including the F08 assessment resize regression. Do not silently degrade essential presentation or alter unrelated tutorials.

## 7. Practical examples and executable labs

Prioritize C#, .NET, ASP.NET Core/Web API, React, TypeScript, JavaScript, PowerShell, JSON, Git/GitHub, SQL and enterprise application architecture. Provide complete reproducible examples where appropriate: prerequisites, dependency versions, installation, project structure, source and configuration files, command parameters, API requests/responses, execution steps, expected output, errors and negative cases, verification and cleanup. Define measurable exercise completion criteria. Prefer substantive labs over disconnected fragments. Label simulations, mocks, dry runs, illustrative outputs and live-service dependencies. Never claim an example ran unless actual execution evidence supports it. Do not perform billable API operations or unauthorized external writes; protect secrets and use disposable fixtures.

## 8. Assessments

Create meaningful quizzes and senior-level interview questions with valid learning-target references. Use single/multiple choice, true/false, output interpretation, bug identification, configuration analysis, troubleshooting and architecture decisions as supported by the existing schema. Avoid predictable answer keys, implausible distractors and duplicate prompts. Test engineering judgment and technical understanding. Interviews require substantial answers, key points, probing follow-ups with answers, trade-offs and failure scenarios. Verify correctness against sources and tested examples. Do not silently introduce unsupported assessment formats.

## 9. Repository and isolation

Use the latest verified `dev` SHA as the base for `chatgpt-tutorial-v3`. Create an isolated checkout/worktree and separate tutorial identity `chatgpt-v3`; do not change the default selection or migrate progress without authorization. Preserve original ChatGPT and V2 editions, existing bookmarks and assessment progress, application functionality, unrelated tutorials, unrelated worktree changes and Git history. Maintain existing JSON and application contracts wherever practical. Keep coordination documents in `Chat GPT Repo/`. Include `Generated-by: ChatGPT Work` in every AI-generated implementation commit. Do not force-push or rewrite history. Check repository workflow triggers before external operations. Publish only to the feature branch; do not open deployment-triggering PRs, merge into `dev` or deploy without explicit R08 authorization.

## 10. Mandatory code and content quality gates

Inspect current scripts, CI rules and Playwright configuration first. Run applicable existing checks before publishing implementation changes; do not bypass the local validation pipeline through direct GitHub API writes. Run the full suite on the final candidate and integration rehearsal:

```sh
npm ci
npm run lint
npm run prettier:check
npm run validate:content
npm run typecheck
npm run typecheck:tests
npm run build
npm run check:budget
npm test
npm run test:e2e
```

Use the correct application working directory and documented test prerequisites. Fix newly introduced lint, formatting, validation, build and test failures; do not disable rules to pass. Record existing baseline failures separately with evidence, and report unavailable checks as blocked/not run, not passed. Verify standalone lab files and code embedded in JSON using suitable language tools; application ESLint does not automatically inspect embedded source strings. Run or compile appropriate C#, PowerShell, TypeScript, JSON and other examples. Respect CI and branch protections. Report exact candidate revision, commands, actual results and test environment.

## 11. Independent technical, editorial and visual validation

Structural validity and passing software tests do not establish educational quality. Compare the actual instructional material of every module against the capability inventory and authoritative sources. Check inclusion, depth, technical accuracy, terminology, source traceability, operational usability, examples, visual readability and assessment correctness. Review the actual files and rendered pages, not merely progress summaries. Use a separate reviewer or independent review pass where available; identify which review was actually performed. Reconcile the coverage matrix and resolve substantive gaps before claiming completion.

Verify browser behavior: tutorial selection, contents navigation, lesson formatting, headings, lists, numbering, tables, diagrams, code, notes and warnings, search, bookmarks, quizzes, interview ratings, persistence, responsive layouts, legacy progress isolation and performance (including full-corpus search). Test actual built assets and distinguish local fixtures from real hosting and authenticated account flows. Recheck source freshness before release. Review current `dev` changes and perform a clean integration rehearsal without deployment. Record residual risks and rollback plan.

## 12. Required deliverables

Publish V3 content, labs, assessments and consolidated supporting documents to the feature branch. Store the following in `Chat GPT Repo/`:

| File | Required content |
|---|---|
| `R01-Official-Documentation-Inventory.md` | Actual reviewed source inventory, capability IDs, scope and source limitations |
| `R02-Curriculum-Coverage-Matrix.md` | Capability-level V2 gaps and V3 coverage/evidence, exclusions and unverified items |
| `R03-Complete-Curriculum.md` | Full five-level hierarchy, prerequisites and coverage mapping |
| `R04-R07-Implementation-and-Validation-Report.md` | Actual implementation, editorial/technical/browser evidence, statistics, limitations, release and rollback considerations |
| `V3-Progress.md` | Single authoritative checkpoint and resume record (see Section 13) |

Do not create separate progress documents for every module/session. Supporting inventories may be split into machine-readable files if necessary, with a clear index. Reports must describe actual results, not proposed future work. The final report must name the reviewed candidate commit and distinguish any subsequent report-only commit.

## 13. Progress tracking, handoff and reporting protocol

### 13.1 Continuous execution

Reporting is not an approval gate. Continue automatically within the active assignment through R01–R07 where possible. Update the single progress document after meaningful checkpoints (completed phase, validated content batch, blocker, or impending session interruption). Commit and push reviewable validated batches as appropriate. Never claim a batch is published until the remote branch and commit are verified. Do not imply asynchronous work if no active execution exists.

### 13.2 Authoritative checkpoint format

Maintain `Chat GPT Repo/V3-Progress.md` with:

- UTC timestamp, repository, branch, base SHA, latest local candidate SHA and verified remote SHA; distinguish unpublished local changes.
- Overall status, current phase, last completed operation and exact next operation.
- Phase table:

| Phase | Deliverable | Status | Completed / total | Evidence / commit |
|---|---|---|---|---|
| R01 | Documentation inventory | Pending | Indeterminate | — |
| R02 | Coverage analysis | Pending | Indeterminate | — |
| R03 | Curriculum design | Pending | Indeterminate | — |
| R04 | Instructional content | Pending | Indeterminate | — |
| R05 | Examples and labs | Pending | Indeterminate | — |
| R06 | Assessments | Pending | Indeterminate | — |
| R07 | Validation | Pending | Indeterminate | — |
| R08 | Integration/deployment | Awaiting approval | Not started | — |

Allowed statuses: Pending, In progress, Implemented, Validated, Blocked, Awaiting approval, Complete. Calculate completion only from known measurable totals; show indeterminate until scope is established. Do not use a percentage based on arbitrary phase weighting or word count as evidence of overall quality.

- Module matrix:

| Module / ID | Documentation | Coverage | Content | Examples/labs | Quiz | Interview | Validation | Commit/evidence |
|---|---|---|---|---|---|---|---|---|

Track each dimension independently. A module is complete only when all applicable requirements are fulfilled and verified. Outline-only modules are not complete. Mark nonapplicable categories with justification.

- Cumulative metrics: source pages discovered/reviewed; capability counts by complete/partial/missing/outdated/excluded/unverified; hierarchy counts; authored versus planned subsections; explanation word count (diagnostic only); examples and runnable labs; actually executed/passed/failed/unrun examples; quiz/interview counts; unresolved findings by severity. Include denominators and clearly label changing scope.
- Validation log: command/check, candidate SHA, environment, result (pass/fail/blocked/not run), concise observed evidence and baseline classification. Record browser/device and live versus fixture boundaries.
- Decisions and deviations: architectural choices, exclusions, source changes, permissions, remaining risks and any required approval.
- Handoff state: paths changed, last commit, worktree state, uncommitted changes, known blockers, dependencies, next batch and exact commands or tasks to resume. Do not include credentials or secret values.

### 13.3 Concise chat progress format

At natural checkpoints, use this format (no routine approval question):

```text
V3 | Rxx | <status>
Completed: <actual deliverables since previous report>
Progress: <measurable counts / known totals; indeterminate if unknown>
Validation: <passed / failed / blocked / not run>
GitHub: <branch @ verified SHA or not yet pushed>
Remaining: <specific work and limitations>
Next: <exact next operation>
Progress record: <link to V3-Progress.md>
```

Keep routine reports brief. If work can continue in the current execution, continue without waiting for Viktor. If a real blocker arises, state the observed error, attempted resolution, affected scope, remaining independent work and precise decision or access required. Do not call the assignment complete merely because a session ends.

### 13.4 Session interruption and resume

If execution stops because of a usage limit, environment constraint or session interruption, leave a durable checkpoint with exact completed and pending work. Preserve uncommitted work safely; publish only after applicable checks and authorization. Provide one short copyable resume instruction, for example:

```text
Resume ChatGPT Tutorial V3 using Chat GPT Repo/V3-Progress.md on chatgpt-tutorial-v3. Verify the recorded remote SHA and local worktree state. Continue from the exact next operation; do not repeat completed work. Execute remaining R01–R07 without routine approval gates. Stop before R08 merge/deployment.
```

Another session must be able to resume using the repository and checkpoint without reconstructing the entire conversation. Do not assume separate chats automatically share local files, execution state or permissions.

### 13.5 Final handoff format

Only present a completion handoff when R01–R07 are actually complete; otherwise label it partial or blocked and identify outstanding work. Include:

1. Overall decision: ready for independent review, incomplete, or blocked.
2. Verified feature branch, full candidate SHA, base/current dev SHA, and links to all deliverables.
3. Coverage matrix totals, residual exclusions and unverified capabilities.
4. Curriculum and assessment statistics; executed lab evidence.
5. Actual visual presentation evidence and representative browser routes/screenshots where useful.
6. Full validation summary, failures and unrun checks, baseline versus introduced issues.
7. Changed-file scope, architectural decisions, limitations and security/operational risks.
8. Integration rehearsal, CI status, release and rollback plan.
9. Exact next action: independent technical/editorial review and explicit Viktor approval for R08.

Do not merge or deploy while handing off for review.

## 14. Final execution directive

Proceed immediately with R01–R07 as one continuous authorized assignment. Research comprehensively, derive the curriculum from authoritative documentation, write substantial technical content, format it like a professional book, implement and test practical labs, and verify the actual results. Publish completed, validated work to `chatgpt-tutorial-v3`. Maintain the durable progress record and do not stop for routine planning approvals. Do not claim completion while substantive gaps remain. Preserve both existing editions and do not merge into `dev` or deploy until Viktor explicitly authorizes R08.