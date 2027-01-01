# T03A — React fundamentals

Status as of this feature branch checkpoint. T02SR is complete. React M01 is in progress. Deployment is pending completion of the React scope and integration into dev.

## TypeScript module numbering

Commit `1f87859d7efc1e5e107c359a459d91a72067ed29` makes the TypeScript reader display M01–M16 using the curriculum's module order. The curriculum and content IDs remain 17–32. The reader still uses original IDs for URLs, cross-reference targets, bookmarks and progress. The standalone content directory is byte-identical to the dev baseline. Other tutorials keep their existing labels.

Focused Chromium checks at 1440, 800 and 360 CSS pixels covered all 16 menu badges, first and last module headings, topic badges, a legacy subsection deep link, a cross-reference with a remapped label and original target, a stored bookmark, and an existing progress key. React V2 displayed its original M1 badge in the same checks.

## React inventory

Pinned dev baseline `370858cd0bb5bca50760e865a1dc3a8696db97c1` includes T02S `b2e9809`. Instructional counts follow the React classification in [T01 Content Baseline](T01-Content-Baseline.md). The M01 React explanation and pitfall count rose from 4,460 to 8,839 words. Existing subsection IDs, assessment IDs and original example order are preserved.

| Module | Coverage | React words before | React words now | Growth | Examples | Tasks | Solutions | Visuals | Quiz questions | Interview questions |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| M01 Getting Started | 33 of 62 subsections enriched | 4,973 | 10,209 | 105.29% | 144 | 95 | 66 | 33 | 192 | 58 |
| M02 Components and Props | Pending | 14,420 | 14,420 | 0% | 71 | 64 | 0 | 0 | 128 | 65 |
| M03 State and Events | Pending | 17,766 | 17,766 | 0% | 69 | 69 | 0 | 0 | 138 | 70 |
| M04 Hooks | Pending | 27,272 | 27,272 | 0% | 81 | 81 | 0 | 0 | 162 | 85 |

The M01 checkpoint covers toolchain, setup and debugging topics plus the full first-view lesson. Each enriched subsection has three instructional examples and two tasks with two reference solutions. The labs cover asset production and preview, type checking versus transformation, JSX output, component composition, mounting, render and commit, draft identity, lint and browser debugging. They use the reader's existing example jumps and embedded responsive visuals. Added counts are 57 instructional examples, 33 tasks, 66 solutions, 33 visuals, three quiz questions and three senior interview questions. All other M01 subsections and the remaining modules still need coverage.

The four-module subtotal rose from 64,431 to 69,667 React words (+8.13%). The overall React tally rose from 188,423 to 193,659 (+2.78%), against the final 273,213-word target. T01 budgets M01–M03 together at 15,000 net new words, and M04–M06 together at 17,000. The M01 increment accounts for 5,236 of the M01–M03 allocation.

## Validation and delivery

- Content schema validation passed with zero warnings. Reference validation resolved 760 references and listed three existing unresolved C# references.
- Strict TypeScript checks covered 100 added TypeScript and TSX snippets, with companion files for multi-file examples. All 30 snippets with asserted output matched. Bash and JavaScript command examples passed syntax checks. Interactive exercises received focused checks rather than an exhaustive runtime pass.
- A 1440- and 360-pixel browser sample checked example jump controls, a chart, a diagram caption and page width.
- Lint, build and first-screen size budgets passed. Formatting passed on the changed application and content files. The repository-wide formatter flagged unrelated existing files.
- React V1 and the standalone TypeScript and other tutorial content trees are byte-identical to the reviewed dev baseline.
- The remote feature branch contains the numbering correction and M01 checkpoints. Dev integration and Azure workflow initiation are pending.
