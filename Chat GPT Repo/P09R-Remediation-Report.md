# P09R — Final Quality Remediation

**Review status.** The remediation is ready for independent technical and editorial review. Production is awaiting Viktor’s explicit approval. P09’s shared-reader resize finding remains open as a separately scoped change.

- P09 baseline: [27d12e2](https://github.com/NYConfidential/avjn-tutorials-repo/commit/27d12e2dfb8a4b3085e08b77716cb2f8253a91af).
- Review branch: [chatgpt-tutorial-v2](https://github.com/NYConfidential/avjn-tutorials-repo/tree/chatgpt-tutorial-v2).
- Rehearsed with the two incoming application files from [dev 2aea433](https://github.com/NYConfidential/avjn-tutorials-repo/commit/2aea433b7be5b56f160c7c6c1bea180f0d598d9d).
- The edition remains `chatgpt-v2`. The 24-module order, 52 topics, 163 subsection IDs, 339 quiz IDs and 63 interview IDs remain in place. Changes are scoped to review-edition content, fixtures and this report.

## Findings and corrective evidence

| Finding | Remediation and remaining evidence |
| --- | --- |
| F01 · Depth | Expanded all 24 modules with specific procedures, data contracts, failure traces or expected observations. M17–M22 each has a worked advanced subsection over 500 words, paired with executable fixtures and operational decision points. The remaining supporting subsections use their existing flexible lengths. |
| F02 · Assessment | Reworked 48 items into engineering scenarios and authored 48 false-key contrast items. The resulting mix has 222 single-choice, 107 true/false, six multiple-choice, two output, and two bug questions. True/false keys are 49 True and 58 False, down from 141 True and 13 False. There are zero exact normalized duplicate prompts. Six advanced interviews now give concrete failure cases and probing follow-ups. Items retain their related learning IDs. |
| F03 · Time conversion | M05 now supplies ISO 8601 input with an explicit offset, `2026-01-12T08:00:00-05:00`, and the corresponding UTC instant, `2026-01-12T13:00:00Z`. The exercise separates formatting behavior from memory and retention conclusions. [Temporary Chat](https://help.openai.com/en/articles/8914046-temporary-chat-in-chatgpt) |
| F04 · Custom GPT lifecycle | M09 states the December 11, 2026 standard retirement and separates eligible workspace deferrals, Enterprise admin migration through February 28, 2027, creation eligibility and continued use. The exercise asks the reader to classify the workspace before choosing a path. Refresh the date-sensitive FAQ before release. [Custom GPT migration FAQ](https://help.openai.com/en/articles/20001519-custom-gpt-retirement-and-migration-faq) |
| F05 · MCP envelope | M20 now includes the declared July 2026 request metadata, Streamable HTTP headers and a locally executed JSON-RPC result/error check. The exercise distinguishes a valid transport from a tool error, and explicitly treats the earlier initialization handshake as a separate interoperability path. No managed-host conformance or legacy SDK smoke test was run. [MCP specification changes](https://modelcontextprotocol.io/specification/2026-07-28/changelog) |
| F06 · Practical work | Added four runnable lab files: the Node fixture suite, a dry-run-first PowerShell vector-store lab, and a .NET 10 project and source file. Revised exercises name input, expected observations and negative cases. M17 frames the SSE wire flow; M18 models tool correlation and decision states; M19–M22 walk through the control and failure paths. The lesson reader can present these in its existing prose/code format. |
| F07 · React stale state | The capstone example now keys its request component by runbook ID and retains AbortController cleanup. A temporary mounted React/jsdom harness demonstrated that already-loaded A is absent during the first B render and that a late response for C cannot overwrite D. The example passed strict TypeScript checking. |
| F08 · Shared-reader resize | Reproduced in Chromium at 390px in both editions. The open dialog remained modal and scroll-locked while the responsive contents layout set `.app-main` to `display: none`, hiding the dialog's ancestor. The pre-existing native modal prevented the underlying contents toggle from receiving pointer input. Escape closed the hidden dialog in both editions. Keep a separate reader change subject to approval, with a regression check for focus, modality, route and assessment state across the breakpoint. Relevant code is `src/App.css` (600px contents rule), `src/features/assessments/PracticePanel.tsx` (native dialog inside the lesson), and `src/app/useScrollLock.ts`. |
| F09 · Repetition | Refactored overlapping passages in M04, M06, M08, M11, M13, M15 and M23 to link to prior instruction and focus on the new mechanism, such as approval-bearing context, versioned checkpoint recovery, hosted ref lookup, non-HTTP call paths or integrated compatibility. Validator confirmed no new unresolved prose references. |
| F10 · Source maintenance | Rechecked product-specific statements for Chat/Work, app access, Codex CLI, GPT migration, Responses, retrieval and MCP. Pinned ASP.NET Core Minimal API and error handling references to the .NET 10 views, and updated the HttpClientFactory canonical link. Real signed-in surfaces, API account entitlement and product deployment remain environment-dependent. |

## Module review coverage

| Modules | Specific changes |
| --- | --- |
| M01–M04 | Added a complete conceptual request/authorization trace, usage and incomplete-output fixtures, a project-scope operating check, GitHub read-only versus write-capable tool distinctions, and a two-turn ownership probe. |
| M05–M08 | Corrected the UTC fixture, added project-role onboarding and revision checks, added prompt baseline/candidate and negative-control steps, and separated evidence selection from checkpoint ownership. |
| M09–M12 | Updated custom GPT lifecycle guidance, added workbook/export and OCR acceptance cases, specified a disposable two-clone Git race, and made WebStorm/Vite setup and readiness checks concrete. |
| M13–M16 | Added an executable .NET rule/adapter fixture, clarified validation and non-HTTP caller evidence, used the observed resize diagnostic to distinguish causes, and added an executable uncertain-write reconciliation scenario. |
| M17–M20 | Added framing, typed-output and tool-correlation tests, a complete synthetic ingestion/search procedure, and a real loopback MCP envelope fixture. |
| M21–M24 | Added a verified deny-before-effect policy test, measured scoring and hard-gate fixtures, an executable compatibility matrix, and mounted capstone React race checks. |

## Run record

Commands are relative to `avjn-tutorials/` unless stated otherwise.

| Check | Observed result |
| --- | --- |
| `npm run validate:content` | Passed with zero validator warnings. 410 prose references resolved. The three pre-existing C# misses remained: `M14.L3.T4`, `M21.L1.T2`, `M21.L1.T3`. |
| Scoped Prettier, `npm run build`, `npm run check:budget` | Passed using the current `dev` package and budget files in the isolated rehearsal. Reported first-screen totals were JS 158.3/200 kB, CSS 22.0/22 kB and HTML 0.8/1 kB. These totals exclude on-demand global search. |
| Targeted Vitest | 26 tests passed across tutorial selection, search indexing, progress, bookmarks and assessments. |
| `node --test public/content/chatgpt-v2/labs/advanced-fixtures.mjs` | Eight tests passed: orchestration recovery, SSE, schema/refusal and correlation, retrieval, MCP loopback HTTP, egress denial, evaluation, and old/new consumer compatibility. |
| .NET 10 fixture | Copied `labs/dotnet/Program.cs` and `AdapterFixtures.csproj` into scratch and ran `dotnet run --project AdapterFixtures.csproj`. Seven checks passed, covering duplicate validation, denied provider calls, authorized result, 429, malformed JSON and cancellation. The validation example tests the rule boundary rather than a real WebApplicationFactory endpoint. |
| Vector-store PowerShell | Ran `pwsh -NoProfile -File public/content/chatgpt-v2/labs/vector-store-fixture.ps1` and verified its no-network dry-run path. The script includes live resource creation, indexing and cleanup only under explicit `-RunLive`. No billable API calls or remote writes were used for verification. |
| Capstone React | Mounted the exact example with fake delayed responses in jsdom. Both first-render and late-response assertions passed, and strict TypeScript checking passed. |
| Reader compatibility | Chromium rendered all 52 topic routes from built local assets. Full-corpus search, bookmark reload, the capstone quiz score and interview rating reload, fresh 390/768/1440px views and legacy progress isolation passed. Warm resize remains the documented F08 separately scoped issue. |

## Remaining decisions

1. Have the technical lead independently review the new advanced walkthroughs, quiz items and capstone examples. The local test suite verifies fixture behavior; it did not exercise a live OpenAI account or managed enterprise roles.
2. Decide whether F08 must be fixed before release. If authorized, isolate reader layout and dialog changes in a separate reviewed patch. Verify touch and keyboard recovery, modal focus and persistence before including it.
3. Re-check current product availability and branch divergence before release. Continue using the release and rollback controls in the [P09 report](P09-Final-Validation-Report.md). Creating a PR can itself trigger a preview, and `dev` has deployment workflows. This remediation does not authorize either.

Sources for the executable contract changes include the [Responses streaming guide](https://developers.openai.com/api/docs/guides/streaming-responses), [function calling guide](https://developers.openai.com/api/docs/guides/function-calling), [Retrieval guide](https://developers.openai.com/api/docs/guides/retrieval), [MCP 2026-07-28 specification](https://modelcontextprotocol.io/specification/2026-07-28), and [.NET 10 Minimal APIs](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/minimal-apis?view=aspnetcore-10.0). The feature commit uses `Generated-by: ChatGPT Work`.
