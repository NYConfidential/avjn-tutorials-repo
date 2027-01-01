# T03A — React Fundamentals M01–M04

## TypeScript module numbering

T02SR integrated independently into dev at `1f87859d7efc1e5e107c359a459d91a72067ed29`. Azure Static Web Apps workflow #364 initiated. The reader displays M01–M16 in curriculum order and retains internal IDs 17–32 for links, bookmarks and progress.

Reused Chromium validation at 1440, 800 and 360 CSS pixels. It covered all 16 menu badges, module and topic headings, a legacy deep link, a cross-reference label and target, a stored bookmark and an existing progress key. The React V2 numbering style and standalone TypeScript content were preserved.

## React M01 — Getting Started

Preserved all 33 previously enriched subsections from `883c3eb` and completed the remaining 29. All 62 have three instructional examples, two exercises, two complete solutions and one visual. The final pass added 42 instructional examples, 29 exercises, 58 solutions, 29 comparison tables, five quiz questions and five interview questions. The module now has 186 examples, 124 exercises, 124 solutions, 62 visuals, 197 quiz questions in 11 topic quizzes and 63 interview questions. All prior example positions and assessment IDs were preserved.

The final 29 subsections cover the TypeScript and mixed-setup buckets of the [T01 ledger](T01-Content-Baseline.md). Their additions therefore do not change the React-only checkpoint total.

| React scope                              | Baseline |   Final |   Growth |
| ---------------------------------------- | -------: | ------: | -------: |
| M01 instructional ledger                 |    4,973 |  10,209 | +105.29% |
| M01 explanation and pitfalls only        |    4,460 |   8,839 |  +98.18% |
| Cumulative instructional ledger          |  188,423 | 193,659 |   +2.78% |
| Cumulative explanation and pitfalls only |  171,561 | 175,940 |   +2.55% |

## Validation and checkpoints

- Scope: M01 lesson, quiz and interview JSON plus this report and the implementation roadmap. The roadmap assigns one React module per task.
- Remote lesson checkpoints: `a464b73` (Tooling and Project Setup) and `9ee727b` (TypeScript Essentials for React and assessments).
- Schema validation passed with zero warnings. Reference validation resolved 760 references and listed three pre-existing C# references. The subsection ledger verified retained content, stable IDs and 1:1 solution matching.
- Strict TypeScript checks covered 92 standalone additions. Two JSON examples parsed, two shell examples passed syntax checks, and focused fixtures verified nine runtime outcomes, the expected type error, and alias resolution in TypeScript and a Vite production build. The shared TypeScript configuration fragment was reviewed as a multi-file example.
- Lint, changed-file formatting, the production build and first-screen size budgets passed. The production build used the existing configuration.
- Optional unit and browser suites were skipped for this content-only completion. Earlier checkpoint validation covered the numbered example jumps and representative visuals at 1440 and 360 CSS pixels.

## React M04 — Hooks

Completed all 81 technical subsections across the five lessons. Each now has three instructional examples and two exercises with individual reference solutions. Descriptive subheadings, short paragraphs and explicit practice steps organize the added material. The existing subsection IDs, example indices, starter code, assessment IDs and reader controls are preserved.

| Lesson                         | Subsections | Examples | Solved exercises | Visuals | Quiz questions | Interview questions |
| ------------------------------ | ----------: | -------: | ---------------: | ------: | -------------: | ------------------: |
| 4.1 useEffect and Side Effects |          20 |       60 |               40 |       4 |             41 |                  21 |
| 4.2 useRef and the DOM         |          14 |       42 |               28 |       2 |             29 |                  16 |
| 4.3 useReducer                 |          14 |       42 |               28 |       2 |             29 |                  16 |
| 4.4 useMemo and useCallback    |          13 |       39 |               26 |       2 |             27 |                  16 |
| 4.5 Custom Hooks               |          20 |       60 |               40 |       2 |             41 |                  21 |
| **Total**                      |      **81** |  **243** |          **162** |  **12** |        **167** |              **90** |

The 12 visuals are five diagrams, five comparison tables and two illustrative line charts. The assessments contain 17 topic quizzes. M04 changes are scoped to the lesson, quiz and interview JSON and these curriculum records.

| React scope                            |  Before |   After | Added |
| -------------------------------------- | ------: | ------: | ----: |
| M04 T01 instructional ledger           |  27,272 |  33,769 | 6,497 |
| Overall React T01 instructional ledger | 205,187 | 211,684 | 6,497 |
| M04 explanation and pitfalls           |  25,115 |  29,800 | 4,685 |
| Overall React explanation and pitfalls | 183,871 | 188,556 | 4,685 |

The [T01 counting rules](T01-Content-Baseline.md#measurement-rules) include exercise prompts and hints in the historical ledger. The explanation and pitfalls rows exclude them. The React goal uses the historical ledger, with 61,529 words remaining toward 273,213. The roadmap budgets approximately 17,000 net words jointly for M04–M06.

M04 was based on dev `a25582492a8c6cfe4d1f86733b5a19fc87ff8ee1`. Remote lesson checkpoints were `9fe26c4`, `064b192`, `bc999b3`, `5bc7550` and `685c61e` in lesson order. M01–M03, the standalone TypeScript Tutorial and React V1 were verified outside the change scope.

### M04 validation

- Content and visual schema passed with zero warnings. Cross-reference validation resolved 760 references and reported the three existing C# references `M14.L3.T4`, `M21.L1.T2` and `M21.L1.T3`.
- Strict TypeScript 6.0.3 fixtures checked all 243 instructional examples and the executable solution snippets. Eight deterministic fixture groups checked reducer transitions, cart history, render output and storage decoding. A disposable Vite 8.4.3 build confirmed that the React Compiler annotation example emitted cache operations for the selected component.
- Lint, changed-file Prettier checks, the production build, first-screen size budgets and Git diff checks passed. Optional local unit, integration and browser checks were deferred. Browser rendering of the visuals and the manual DevTools exercise remain unverified.
