# T01 Content baseline

Source `react` on `dev` at `4fb47ee095d9bc0d9fd1651c5740db34a5fe774b`. The T01 copy has the same lesson, assessment and ancillary payloads, so the baseline also describes the initial `react-v2`.

## Instructional words

| Bucket | Words | How it is used |
| --- | ---: | --- |
| React-specific and React-applied | 188,423 | Denominator for the React increase. Includes TS syntax in lessons where the main outcome requires React. |
| Standalone TypeScript | 27,121 | Existing reusable language/tooling prose. Report separately from the independent curriculum's 60,000–90,000 words. |
| Mixed setup or JSX type checking | 1,515 | Excluded from both targets at baseline. |
| Shared platform and engineering | 30,557 | Browser/security/tooling material with an independent platform objective. Excluded from both targets. |
| Total instructional prose | 247,616 | Sum of the four mutually exclusive buckets. |

At the same counting scope, 30–50% React growth requires **244,950–282,634 final React words**, an increase of **56,527–94,211**. The preferred 45% target is **273,213 words**, up **84,790**. Calculate growth as `(finalReact - 188423) / 188423`; round only for reporting. The independent TypeScript track target includes any retained or rewritten baseline material integrated into that track once. Merely referencing existing standalone prose or duplicating it across tracks earns no additional words.

## Per-module inventory

L = lessons, T = topics, S = subsections, Ex = code examples, Run = examples flagged runnable, Lab = subsections with exercise prompts, V = structured visuals, Q = external quiz questions, I = interview questions, F = interview follow-ups, Inline = inline quiz questions. There are 178 external quizzes and no structured reference solutions. Each of the 771 exercise prompts has hints.

| ID | Module | L | T | S | Ex | Run | Lab | V | Q | I | F | Inline | React | TS | Mixed | Shared |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | Getting Started | 3 | 11 | 62 | 87 | 47 | 62 | 0 | 189 | 55 | 0 | 0 | 4973 | 6965 | 1112 | 1320 |
| 2 | Components and Props | 4 | 13 | 64 | 71 | 64 | 64 | 0 | 128 | 65 | 0 | 0 | 14420 | 0 | 0 | 0 |
| 3 | State and Events | 4 | 14 | 69 | 69 | 69 | 69 | 0 | 138 | 70 | 0 | 0 | 17766 | 0 | 0 | 0 |
| 4 | Hooks | 5 | 17 | 81 | 81 | 81 | 81 | 0 | 162 | 85 | 0 | 0 | 27272 | 0 | 0 | 0 |
| 5 | Context and State Management | 3 | 11 | 52 | 53 | 53 | 52 | 0 | 104 | 55 | 0 | 0 | 13323 | 0 | 0 | 0 |
| 6 | Data and Routing | 4 | 18 | 80 | 80 | 21 | 80 | 0 | 160 | 90 | 4 | 0 | 19950 | 1641 | 0 | 0 |
| 7 | Advanced Patterns | 4 | 14 | 69 | 72 | 70 | 69 | 0 | 138 | 70 | 0 | 0 | 23670 | 1085 | 0 | 0 |
| 8 | Quality and Shipping | 3 | 14 | 64 | 86 | 0 | 64 | 0 | 128 | 70 | 0 | 64 | 15361 | 0 | 0 | 6588 |
| 9 | Advanced TypeScript | 3 | 8 | 35 | 59 | 59 | 35 | 0 | 70 | 40 | 22 | 0 | 0 | 13359 | 403 | 0 |
| 10 | Rendering Internals and Performance | 3 | 9 | 34 | 34 | 0 | 34 | 0 | 70 | 45 | 13 | 0 | 9155 | 0 | 0 | 5267 |
| 11 | Server Rendering and Frameworks | 3 | 8 | 30 | 33 | 0 | 30 | 0 | 62 | 40 | 40 | 0 | 12249 | 0 | 0 | 0 |
| 12 | Security and Authentication | 3 | 8 | 27 | 38 | 14 | 27 | 0 | 60 | 40 | 8 | 0 | 0 | 0 | 0 | 8918 |
| 13 | Accessibility, Testing and Observability | 4 | 8 | 28 | 46 | 11 | 28 | 0 | 58 | 40 | 25 | 0 | 5399 | 0 | 0 | 6062 |
| 14 | Architecture at Scale | 3 | 9 | 30 | 40 | 28 | 30 | 0 | 66 | 45 | 8 | 0 | 7083 | 2813 | 0 | 2402 |
| 15 | Migration and Team Practice | 3 | 8 | 25 | 34 | 0 | 25 | 0 | 52 | 40 | 17 | 0 | 9124 | 1258 | 0 | 0 |
| 16 | Front-End System Design | 3 | 8 | 21 | 24 | 24 | 21 | 0 | 52 | 40 | 21 | 0 | 8678 | 0 | 0 | 0 |
| TOTAL |  | 55 | 178 | 771 | 907 | 541 | 771 | 0 | 1637 | 890 | 158 | 64 | 188423 | 27121 | 1515 | 30557 |

## Measurement rules

1. Walk `lessons/module-*.json` and count at subsection level. Count the words in `explanation`, each `pitfalls` item, `exercise.prompt` and each `exercise.hints` item. Split the fields before tokenization.
2. Exclude content titles, goals, introductions, code declarations and examples, starter code, expected output, source metadata, visuals and assessment text. Exclude standalone URLs and fenced code from counted fields. Count prose link labels and inline identifiers. Hyphenated words and contractions are single tokens. Example bodies and solution code remain excluded in later phases. Count the instructional explanation of a solution if it lives in the subsection prose.
3. Assign each entire subsection by primary learning objective. An example in TSX does not make language-only instruction React-specific. React-applied instruction, such as typing React events or preserving reducer state across renders, stays in React. Apply the configured baseline prefixes in order. Match an exact ID or a dotted descendant of that ID. The classification is an editorial accounting rule and does not split sentences within a subsection.

The ordered T01 prefixes and fallback bucket are stored in the `t01` word profile in [tutorial-development.json](../../avjn-tutorials/docs/tutorial-development.json). Exact-ID editorial exceptions, when needed, go in that profile’s `overrides` map.

Maintain a per-ID classification ledger from T02 onward, with each new ID explicitly classified. Record reclassification of a carried-forward subsection separately. A reclassification alone earns no growth credit. New React-specific subsections under previously shared modules must be recorded as explicit new React IDs. Report final whole-track totals and net changes, plus a prose-only breakdown of explanation/pitfall words so exercise prompts cannot crowd out substantive teaching.

### Reproduce the counts

From `avjn-tutorials/`, run `npm run --silent tutorial -- metrics --tutorial react --json` at the baseline content or on a revision that retains it. Inspect `scopeTotals.buckets` for the four classifications and both word scopes. Use `--tutorial react-v2` to measure the current curriculum with the same classification and accounting. Add a repeated `--module` flag for exact stable IDs.
