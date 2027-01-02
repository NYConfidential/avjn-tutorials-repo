# T08D — Claude and ChatGPT readability and example placement

The feature applies the [approved subsection formatting](../../avjn-tutorials/docs/CONTENT-GUIDE.md#subsection-formatting) to both AI tutorials. The initial dev baseline was `0b583779c4429f4756e8d9f3186c839894a3d558`.

## Readability and example placement

- Reviewed Claude M01–M23 and ChatGPT M01–M18. Prose changed in 187 of 669 Claude subsections and 162 of 167 ChatGPT subsections. The pass broke up dense text, reused existing bold lead-ins as headings where appropriate, and used lists and inline code for related items and technical identifiers.
- Set explicit positions for 693 Claude and 159 ChatGPT worked examples. Of these, 617 Claude and 136 ChatGPT controls now appear before the end of their explanation. Kept paired controls together where the examples share a concept or procedure.
- The stored examples are worked examples. Neither tutorial contains a separately authored exercise reference solution to group. The existing exercise prompts, starter code, hints, quizzes, interviews, visuals and references were preserved.
- Both tutorial registry entries enable the existing numbered jumps. Claude now uses static files so its authored positions reach the reader even when the browser requests API content. The API and database schemas retain their existing behavior.

## Instructional word counts

The repository prose measure counts explanations and pitfalls. Reviewed subsection totals include sections with no prose edits.

| Module    | Claude reviewed | Claude before → after | ChatGPT reviewed | ChatGPT before → after |
| --------- | --------------: | --------------------: | ---------------: | ---------------------: |
| M01       |              49 |         9,756 → 9,759 |               15 |          4,307 → 4,307 |
| M02       |              39 |         7,923 → 7,924 |                4 |          1,071 → 1,077 |
| M03       |              39 |         6,590 → 6,590 |                4 |          1,384 → 1,384 |
| M04       |              17 |         2,972 → 2,972 |                3 |          1,005 → 1,005 |
| M05       |              33 |         5,806 → 5,806 |               12 |          2,577 → 2,577 |
| M06       |              24 |         4,103 → 4,103 |                7 |          2,280 → 2,280 |
| M07       |              30 |         5,263 → 5,263 |                8 |          2,459 → 2,459 |
| M08       |              58 |       12,297 → 12,297 |                2 |              593 → 593 |
| M09       |              21 |         3,657 → 3,657 |               30 |          7,694 → 7,694 |
| M10       |              37 |         8,533 → 8,533 |               11 |          2,924 → 2,924 |
| M11       |              25 |         4,300 → 4,300 |                9 |          2,264 → 2,264 |
| M12       |              38 |         7,754 → 7,754 |                4 |          1,249 → 1,249 |
| M13       |              49 |         9,773 → 9,773 |                9 |          2,275 → 2,275 |
| M14       |              38 |         8,574 → 8,574 |                8 |          1,967 → 1,967 |
| M15       |              38 |         7,912 → 7,912 |                5 |          1,571 → 1,571 |
| M16       |              21 |         4,008 → 4,008 |               10 |          2,424 → 2,424 |
| M17       |              26 |         9,716 → 9,716 |                9 |          2,285 → 2,285 |
| M18       |              12 |         4,452 → 4,452 |               17 |          3,730 → 3,730 |
| M19       |              18 |         6,815 → 6,815 |                — |                      — |
| M20       |              13 |         4,501 → 4,501 |                — |                      — |
| M21       |              22 |         7,717 → 7,717 |                — |                      — |
| M22       |              19 |         7,089 → 7,089 |                — |                      — |
| M23       |               3 |             739 → 739 |                — |                      — |
| **Total** |         **669** | **150,250 → 150,254** |          **167** |    **44,059 → 44,065** |

React TypeScript measured 304,986 prose words, 352,783 prose, prompt and hint words, and 270,766 T01 React-classified words in both snapshots.

## Validation

- Snapshot comparisons retained every stable ID. The structured comparison preserved all 852 example payloads and their array order, verified that every placement names a valid block in reading order, and matched all fields outside the edited explanation and placement. The C#, React TypeScript and TypeScript content trees matched dev.
- Scoped and repository-wide content and reference checks passed. The full check resolved 398 references with zero errors or warnings. Lint, Prettier, test type checking, production build and first-screen budgets passed.
- Chromium passed 24 subsection and viewport combinations across both tutorials at 290, 360 and 1440 px in light and dark. Checks covered prose fit, contextual arrows, example titles, deep links, collapse, reopening, focus, and Back to Lesson and browser history. Four extra checks confirmed that Back to Lesson stays pinned while scrolling through a long example. Scroll restoration was within 1 CSS pixel of the saved position.
- All 45 focused Playwright regression cases passed. The Claude reader assertion checks the static path even when API content is requested. The warning tests exercise a database-backed registry fixture to retain coverage for stale content warnings.
- Lesson prose fit every sampled width. The existing 3 px document overflow at 290 px remains deferred to T09. Optional unit tests and browser checks for unaffected tutorials were skipped. The separate Prettier check on the repository knowledge docs reported the same existing formatting differences in Architecture and Data Contracts as on dev.
