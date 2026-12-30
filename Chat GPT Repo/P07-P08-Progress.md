# P07–P08 — ChatGPT Advanced Tutorial progress

The technical lead conditionally approved the reference architecture at [5f1973c](https://github.com/NYConfidential/avjn-tutorials-repo/commit/5f1973cf0d4720d33bd4373ed295cda723f14f91). Review batches land on [chatgpt-tutorial-v2](https://github.com/NYConfidential/avjn-tutorials-repo/tree/chatgpt-tutorial-v2). The deployed tutorial and its progress namespace remain separate. The branch history identifies the revision of each reviewed batch.

## Current coverage

24 of 24 modules contain lesson and assessment content. The [complete hierarchy](P03-Complete-Curriculum.md) contains 24 modules, 28 lessons, 52 topics, 66 sections, 163 subsections. Planned modules remain outline-only.

| Module | Title | Written subsections | Explanation words | Quiz questions | Interview questions |
| --- | --- | ---: | ---: | ---: | ---: |
| M01 | ChatGPT Architecture and Ecosystem | 9 | 1,858 | 18 | 3 |
| M02 | Models, Reasoning and Inference | 7 | 1,432 | 14 | 2 |
| M03 | Chat, Work and Codex | 17 | 4,115 | 47 | 14 |
| M04 | Conversation and Context Management | 6 | 1,168 | 12 | 2 |
| M05 | Memory and Personalization | 6 | 1,193 | 12 | 2 |
| M06 | Projects, Instructions and Knowledge Sources | 6 | 1,209 | 12 | 2 |
| M07 | Advanced Prompt Engineering | 6 | 1,136 | 12 | 2 |
| M08 | Context Engineering | 6 | 1,136 | 12 | 2 |
| M09 | Tools, Plugins and External Integrations | 9 | 1,730 | 18 | 3 |
| M10 | Files, Documents and Artifacts | 6 | 1,184 | 12 | 2 |
| M11 | GitHub Integration and Repository Management | 6 | 1,121 | 12 | 2 |
| M12 | Local Development Environment Integration | 6 | 1,164 | 12 | 2 |
| M13 | AI-Assisted Software Development | 6 | 1,052 | 12 | 2 |
| M14 | Application Architecture and Code Generation | 6 | 1,113 | 12 | 2 |
| M15 | Debugging, Testing and Code Review | 6 | 1,068 | 12 | 2 |
| M16 | Agents, Automation and Task Orchestration | 6 | 1,115 | 12 | 2 |
| M17 | OpenAI API and Programmatic Integration | 6 | 1,073 | 12 | 2 |
| M18 | Structured Outputs and Function Calling | 6 | 1,099 | 12 | 2 |
| M19 | Retrieval-Augmented Generation (RAG) | 6 | 1,143 | 12 | 2 |
| M20 | Model Context Protocol (MCP) | 6 | 1,143 | 12 | 2 |
| M21 | Enterprise Security, Privacy and Governance | 6 | 1,080 | 12 | 2 |
| M22 | Reliability, Evaluation and Optimization | 6 | 1,059 | 12 | 2 |
| M23 | Advanced Engineering Workflows | 6 | 1,061 | 12 | 2 |
| M24 | Practical Enterprise Projects | 7 | 1,363 | 14 | 3 |

## Batch verification

- Batch 1 · M03. Added six concrete procedures for project handoffs, model and effort selection, GitHub versus local review, browser previews, CLI permissions and isolated worktrees. Content validation and production build with TypeScript passed. The 25 expected outline notices and three existing C# prose reference misses match the P06 baseline. Product procedures were checked against the official OpenAI Help Center and Codex CLI documentation. Account-specific flows were not exercised against a live ChatGPT or Codex account.
- Batch 2 · M01–M02. Implemented architecture and operating boundaries, an HTTP Responses request, model capability selection, bounded reasoning, usage and incomplete-output handling, cache telemetry, and fixture-based evaluation. Content validation and production build with TypeScript passed. The 23 remaining outline notices are expected. The same three C# prose references remain unresolved. API examples are documented or synthetic and were not run against a live OpenAI project.
- Batch 3 · M04–M06. Implemented conversation checkpoints, Responses continuation boundaries, memory controls, Temporary Chat experiments, projects, source revisioning and approval handoffs. Content validation and production build with TypeScript passed. The 20 expected outline notices remain; the same three existing C# prose reference misses were reported. Product configuration steps are documented, with account-specific behavior left for the reader's authorized environment.
- Batch 4 · M07–M08. Implemented prompt contracts, negative cases, typed-output verification, scoped retrieval, context budgeting and durable checkpoint recovery. Content validation and production build with TypeScript passed. The 18 outline notices are expected; the same three existing C# prose references remain unresolved. Prompt and context fixtures are instructional examples.
- Batch 5 · M09–M10. Implemented plugin and app configuration, approval boundaries, search and deep research, browser verification, custom GPT migration and skills, file ingestion, and export integrity. Content validation and production build with TypeScript passed. The 16 outline notices are expected; three baseline C# references remain unresolved. Provider-specific procedures were checked against official documentation, not executed with an account.
- Batch 6 · M11–M12. Implemented GitHub permissions and refs, local versus hosted comparisons, worktree and scoped publication procedures, Windows and WebStorm/Vite debugger configuration, dependency restore and verification evidence. Content validation and production build with TypeScript passed. The 14 outline notices are expected; the three baseline C# references remain unresolved. IDE and provider UI procedures use documented behavior and were not exercised in an authenticated production environment.
- Batch 7 · M13–M15. Implemented codebase intake, scoped patch and regression procedures, ASP.NET Core/React boundaries, typed domain status and cancellation, compatibility rollout, diagnostic hypotheses, and independent review gates. Content validation and production build with TypeScript passed. The 11 outline notices are expected; the three baseline C# references remain. Code snippets are presented as named fixtures or fragments and were not compiled as separate sample projects.
- Batch 8 · M16–M18. Implemented agent state and approval gates, recurring operations and recovery, Responses HTTP and streaming examples, .NET cancellation and fixture adapters, strict schemas, and function-call correlation with guarded side effects. Content validation and production build with TypeScript passed. The eight outline notices are expected; three baseline C# references remain. Live OpenAI requests and account-specific scheduled tasks were not executed during authoring.
- Batch 9 · M19–M21. Implemented tenant-scoped retrieval, vector-store queries and index cutover, MCP current and legacy protocol boundaries, scoped handles, defensive permissions and retention, incident response, and governance rollback. Content validation and production build with TypeScript passed. The five outline notices are expected; three baseline C# references remain. Live provider and enterprise settings were not exercised. MCP examples explicitly identify protocol revision and are not claims of interoperability with every host.
- Batch 10 · M22–M24 and course-wide verification. Implemented evaluation, reliability, cross-repository release coordination, the grounded runbook capstone and the IT Tutorial capstone. All 24 modules have lessons, quizzes and interview files. The course contains 52 topics, 163 written subsections, 339 quiz questions and 63 interview questions.
- Final structural and build checks passed. The repository content validator reported zero warnings, TypeScript and Vite passed, and 26 targeted Vitest tests passed. The prose reference scan found the same three pre-existing C# links as P06. No new reference failures were reported.
- Final Chromium checks loaded all 52 topic routes from built assets served through request fixtures. Verified a full-course search hit for the final capstone, bookmark reload and namespace isolation in the same browser profile, the capstone quiz score after reload, the interview follow-up and rating persistence, and capstone rendering on fresh pages at 390, 768 and 1440 CSS pixels. The tests used local fixtures, not a deployed site. A responsive check that changed viewport with an assessment already open timed out; the fresh-page checks passed and do not cover that mid-assessment resize transition.
- The M24 C# source compiled and passed its .NET 10 domain self-test. Local HTTP calls verified the grounded and abstention payloads. The React example typechecked under strict TypeScript; it was not mounted as a standalone app. Live OpenAI API calls, authenticated ChatGPT/Codex account configuration and production behavior were not exercised.


## Compatibility and limits

The existing reader and contracts remain in use. Shell commands, API examples and account-specific procedures run in the reader's authorized environment. Expected output labeled illustrative describes the shape of the result, independently of whether the reviewer executes an example. References are recorded alongside the respective lessons. The reader's startup budget does not measure global search over a fully authored course.

No merge or production deployment is part of P07–P08.
