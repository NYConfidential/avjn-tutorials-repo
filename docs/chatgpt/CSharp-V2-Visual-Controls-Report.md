# C# Tutorial V2 visual controls completion report

## Executive summary

C# Tutorial V2 (`csharp-v2`) now has **77 visuals across 68 topics in all 30 modules**, up from 18 visuals in the module 14 threading pilot. The work adds 59 visuals and extends the existing React renderer with accessible comparison tables, readable plots and diagrams, and horizontal scrolling contained within wide visuals. All numerical examples are illustrative calculations or explicitly hypothetical data.

The threading pilot remains in module 14. It now includes thread-pool starvation, synchronization primitive selection and cooperative cancellation. The scheduler diagram now connects a worker directly to another worker’s local queue. The callback chart explains what can and cannot be inferred between samples.

## Completed phases

| Phase                         | Result                                                                                                                                                                                       |
| ----------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| P01 Baseline and gap analysis | Confirmed the reference commit `414bbf05bd60abb0ef5b9cc7d58253c33e07a86e`, reviewed the latest `dev` checkout, verified the pilot's edition and identified responsive, chart and table gaps. |
| P02 Visual-control completion | Completed scroll containment, keyboard access, chart alignment and labels, intrinsic diagram sizing, and the shared comparison-table renderer and validation contract.                       |
| P03 Pilot validation          | Retained all 18 pilot visuals, revised the scheduler and timer explanations, added three complementary visuals, and exercised pilot renderers in both themes.                                |
| P04 Curriculum enrichment     | Reviewed all 30 modules and attached visuals to existing explanations at stable subsection IDs.                                                                                              |
| P05 Technical validation      | Ran shared schema and reference checks, application and test TypeScript checks, lint, formatting comparison, unit tests, browser coverage, and the build and budget checks.                  |
| P06 Final review              | Reviewed educational claims, browser evidence, content identity and change scope. Verified the tracking branch for review.                                                                   |

## Visual controls and inventory

| Type              | Before |  After | What changed                                                                                                                                                                                  |
| ----------------- | -----: | -----: | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Mermaid diagrams  |     14 |     46 | Use the native SVG viewBox width and scroll within the figure when needed. Final mix is 29 flowcharts, 10 sequences, three state diagrams, three class diagrams and one architecture diagram. |
| Charts            |      2 |      7 | Keep tick labels readable, center bar groups under category labels and reuse the table for exact Cartesian values. Final mix is three bar, two line, one scatter and one pie.                 |
| SVG illustrations |      2 |      7 | Retain the two threading illustrations and add five SVGs for storage, aliases, boxing, a span slice and native struct layout.                                                                 |
| Comparisons       |      0 |     17 | Reuse the chart data table with column and row headings. Validate `description`, `columns`, and the number and shape of `rows` in the shared runtime and content schema.                      |
| **Total**         | **18** | **77** | **59 added.**                                                                                                                                                                                 |

## Module coverage

Counts are for the completed edition.

| Module                                     | Visualized concepts                                                                                                              | Diagrams | Charts | SVGs | Tables |
| ------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------- | -------: | -----: | ---: | -----: |
| 01 Getting Started                         | Compilation and execution, deployment modes                                                                                      |        1 |      0 |    0 |      1 |
| 02 Types and Variables                     | Frame and heap storage, reference aliasing, boxing copies                                                                        |        0 |      0 |    3 |      0 |
| 03 Operators and Expressions               | Short-circuit evaluation, null-conditional evaluation                                                                            |        1 |      0 |    0 |      1 |
| 04 Control Flow                            | Post-test loops, loop selection                                                                                                  |        1 |      0 |    0 |      1 |
| 05 Methods                                 | Parameter storage, overload resolution                                                                                           |        1 |      0 |    0 |      1 |
| 06 Classes and Structs                     | Base and derived construction order                                                                                              |        1 |      0 |    0 |      0 |
| 07 Inheritance and Interfaces              | Accessibility boundaries, overrides and hiding, inheritance and interface implementation                                         |        1 |      0 |    0 |      2 |
| 08 Records, Tuples and Pattern Matching    | Return-value shapes, guards and fallback paths                                                                                   |        1 |      0 |    0 |      1 |
| 09 Collections                             | Search probe counts, collection choice by dominant operation                                                                     |        0 |      1 |    0 |      1 |
| 10 Generics                                | Covariance and contravariance                                                                                                    |        1 |      0 |    0 |      0 |
| 11 Delegates, Events, and Lambdas          | Closure capture, event subscription and invocation                                                                               |        2 |      0 |    0 |      0 |
| 12 LINQ                                    | Deferred filtering and iterator pull                                                                                             |        1 |      0 |    0 |      0 |
| 13 Exception Handling                      | Exception filters and unwinding, failure contracts                                                                               |        1 |      0 |    0 |      1 |
| 14 Multithreading and Parallelism          | Lifecycle, shared state, synchronization, deadlocks, concurrent collections, parallel costs, scheduling, cancellation and timers |       16 |      2 |    2 |      1 |
| 15 Asynchronous Programming                | Await state transitions, return contracts, overlapping I/O, context deadlock                                                     |        2 |      1 |    0 |      1 |
| 16 Files, Streams, and Serialization       | Layered stream ownership and disposal                                                                                            |        1 |      0 |    0 |      0 |
| 17 Reflection and Attributes               | Reflection, cached delegates and generated registration                                                                          |        0 |      0 |    0 |      1 |
| 18 Advanced Memory and Reference Safety    | Span slicing and rental ownership                                                                                                |        1 |      0 |    1 |      0 |
| 19 Unsafe Code and Native Interoperability | Struct alignment and native callback lifetimes                                                                                   |        1 |      0 |    1 |      0 |
| 20 Organizing and Testing Code             | Project dependency graph                                                                                                         |        1 |      0 |    0 |      0 |
| 21 Dependency Injection and Hosting        | Scope identity and captive dependency lifetime                                                                                   |        1 |      0 |    0 |      1 |
| 22 Text, Time and the Command Line         | Civil-time gaps, overlaps and UTC mapping                                                                                        |        0 |      0 |    0 |      1 |
| 23 Networking, I/O and Caching             | Circuit breaker states, consumed and examined pipe cursors                                                                       |        2 |      0 |    0 |      0 |
| 24 Runtime, Memory and Performance         | GC generations and reachability, latency tails, allocation, benchmark interpretation                                             |        1 |      3 |    0 |      1 |
| 25 Roslyn and Metaprogramming              | Incremental generator invalidation                                                                                               |        1 |      0 |    0 |      0 |
| 26 Expression Trees and Query Providers    | Expression translation and execution boundaries                                                                                  |        1 |      0 |    0 |      0 |
| 27 Security                                | Resource-based authorization                                                                                                     |        1 |      0 |    0 |      0 |
| 28 Testing Beyond Unit Tests               | Shrinking inputs, load and reliability test selection                                                                            |        1 |      0 |    0 |      1 |
| 29 Design and Architecture                 | Strategy and decorator, dependency direction, transactional outbox                                                               |        2 |      0 |    0 |      1 |
| 30 Delivery and Operations                 | Telemetry correlation and canary promotion                                                                                       |        2 |      0 |    0 |      0 |

## Changed files and technical decisions

- Application, under `avjn-tutorials/src/features/visuals/` — `TutorialChart.tsx`, `TutorialDiagram.tsx`, `TutorialImage.tsx`, `TutorialVisual.tsx`, `visualModel.ts`, `visuals.css`, and new `TutorialTable.tsx` and `VisualScroll.tsx`.
- Content, under `avjn-tutorials/public/content/csharp-v2/` — `lessons/module-01.json` through `lessons/module-30.json`, and five SVGs in `images/memory/`: `value-storage.svg`, `reference-aliases.svg`, `boxing.svg`, `span-slice.svg` and `struct-layout.svg`.
- Tests — `avjn-tutorials/src/features/visuals/visualModel.test.ts` and `avjn-tutorials/tests/e2e/tutorialVisuals.spec.ts`.
- Guidance — `avjn-tutorials/docs/CONTENT-GUIDE.md` and `docs/chatgpt/ai-context/DATA-CONTRACTS.md`.

Comparison tables share the existing chart data presentation. The repository uses a code-defined schema, shared by the content validator and reader. Mermaid definitions remain limited to supported static types and render as images with text alternatives. Both chart styles and tables inherit theme tokens. Narrow plots and dense diagrams can be scrolled by keyboard or touch. Illustrations use their own contrast-safe palettes. Visual chunks and Mermaid plugins still load on demand.

A structural comparison against the baseline verified that removing the `visuals` properties makes the 30 lesson documents identical as parsed JSON. The diff adds visuals and normalizes existing formatting in affected files. Curriculum, assessment and cross-reference files were preserved byte for byte. The first C# edition and the other tutorial editions fall outside the change set.

## Validation

| Check                                | Result                                                                                                                                                                                                                                          |
| ------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| JSON schema, assets and references   | `npm run validate:content` passed with zero schema warnings. The reference scan matched 743 links and reported three legacy C# references, reproduced on `dev`. All seven SVGs rendered in Chromium.                                            |
| TypeScript, lint and patch integrity | `npm run build`, `npm run typecheck:tests`, `npm run lint` and `git diff --check` passed.                                                                                                                                                       |
| Formatting                           | All changed application files checked by the application’s Prettier command passed. The full check reported 115 existing formatting warnings, down from 136 on `dev`.                                                                           |
| Unit tests                           | 862 tests passed across 193 test files.                                                                                                                                                                                                         |
| Visual browser tests                 | 12 passed at 290, 360, 800 and 1,440 CSS pixels. Covered the five Mermaid diagram types, four chart types, SVG images, tables, keyboard scrolling, theme changes and invalid visual fallbacks.                                                  |
| Existing browser tests               | 60 passed across navigation, example and exercise headers, responsive assessments and the ChatGPT V3 reader regression suite.                                                                                                                   |
| Visual inventory smoke pass          | All 77 visuals on 68 production-preview topic routes rendered at 290 CSS pixels, stayed within their lesson containers, and produced zero uncaught page errors. Reviewed captures at phone, tablet and desktop widths in light and dark themes. |
| Production bundle budget             | Gzipped first-screen JavaScript 158.5/200 kB, CSS 22.0/22 kB and HTML 0.8/1 kB. Each is within its limit.                                                                                                                                       |

## Known limitations

- The three legacy C# reference warnings and 115 unrelated formatting warnings remain on the baseline paths.
- Some routes show four pixels of document-level overflow at 290 CSS pixels during mobile emulation. Baseline comparisons reproduced the same width. Figures stayed within the reading pane.
- Browser validation used Chromium with phone and tablet viewport emulation. Physical devices and other browser engines were outside the test matrix.
- The charts contain illustrative values. They make no claims about measured runtime or benchmark performance.

## Repository status

| Item                       | Value                                                                                                       |
| -------------------------- | ----------------------------------------------------------------------------------------------------------- |
| Integration baseline       | `ff812ef9148fdd16c8ac25620c0cdb0bb39853ac`                                                                  |
| Isolated branch            | `feature/csharp-v2-visual-controls`                                                                         |
| Implementation commit      | `e876c3ba4e5017511d6ec4b3972576bb6ef2f9e9`                                                                  |
| Working tree               | Clean at the published report revision                                                                      |
| Integration and deployment | The review branch was published for inspection. Merge and deployment remain pending separate authorization. |
