# Tutorial execution playbook

Start with [PROJECT-INSTRUCTIONS.md](PROJECT-INSTRUCTIONS.md), then use [INDEX.md](INDEX.md) to retrieve the assigned tutorial’s plan, contracts and latest checkpoint. Reuse the registry and curriculum already in the repository. Use the live source and remote refs to confirm scope. Keep authorization, stable IDs and deployment rules from the master instructions.

1. Pin the authorized branch baseline. Use `list` to confirm the tutorial and stable module IDs. Capture a before snapshot with the assigned IDs. Keep the snapshot outside tutorial content and preserve it across resumptions. For a substantial assignment, commit and push completed increments and retain the snapshot or its generated comparison with the authorized checkpoint.
2. Inspect the selected module metrics and findings. Edit the assigned material and update only affected curriculum or checkpoint records. Derive written or outline status and current counts from the existing curriculum and source.
3. Run scoped validation and focused checks on the actual changes. Use `compare` to check retained IDs. Run the repository checks required for integration. Check existing example order and semantic identity separately. Record unrelated warnings with baseline evidence and leave final formatting policy to the planned formatting assignment.
4. Capture the after snapshot using the same IDs. Use `report` to generate the metrics and ID portion of the completion report. Record deployment initiation only when authorized and applicable. Stop once initiation is confirmed.

## Contextual example placement

For tutorials with example jumps enabled, set `codeExamples[].linkAfter` to the one-based index of the relevant blank-line-separated explanation block. Assign placements by instructional meaning, not equal spacing. Avoid default end-of-explanation grouping unless pedagogically justified. Recheck placements whenever explanation blocks change; preserve example order, stable anchors and back navigation. Distinguish worked examples from exercise solutions in authoring and metrics. If the existing renderer cannot label solutions separately or meet the desired presentation, report the limitation rather than modify application code without authorization.

Follow the [subsection formatting standard](../../../avjn-tutorials/docs/CONTENT-GUIDE.md#subsection-formatting). In TypeScript M05 (`21.1.1.1.1`) and React TypeScript M10 (`10.1.1.1.1`), the worked-example controls follow three distinct concepts. The separately labeled reference-solution row retains the original example ordinals and titled panels. `linkAfter` can target explanation blocks, so use the exercise prompt to identify the related reference-solution controls. For tutorials without example jumps, the example controls remain in their existing panel locations.

## Combined formatting and example-placement pass

1. Use the existing scoped metrics and diagnostics to pin module and tutorial baselines. Reuse the [T06 findings](../../react-v2/T06-Final-Acceptance-Report.md#deferred-findings) to prioritize collapsed prose runs, grouped worked examples, and out-of-order placements.
2. Review each assigned subsection once. Use TypeScript M05, S1.1 (`21.1.1.1.1`) as the mobile reference for grouping related sentences under descriptive bold labels and listing parallel runtime responsibilities. Finalize paragraphs, labels, lists, and inline code first. Assign `linkAfter` in the same review using the final block boundaries. Keep worked examples in reading order, and preserve source array order and solution titles.
3. Validate and compare each module batch with the existing commands. Check that diffs preserve instructional meaning, code, and stable IDs. Sample both themes and representative desktop and mobile routes for each affected reader pattern, including contextual jumps, collapse, Back to Lesson, and horizontal overflow. Read the revised passage at 290 px, 360 px, and desktop widths. Check that headings stay with their first paragraph, related ideas are easy to scan, and list items wrap legibly. Record recurring renderer limitations in the batch report.

## Commands

Run from `avjn-tutorials/`. Examples below use stable IDs. TypeScript display position 1 uses stable ID 17. Repeat `--module` for multiple modules, or omit it for a tutorial-wide scope.

| Task                                               | Command                                                                                                            |
| -------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| Discover tutorials                                 | `npm run tutorial -- list`                                                                                         |
| List module IDs and positions                      | `npm run tutorial -- list --tutorial typescript`                                                                   |
| Measure a tutorial or specific modules             | `npm run tutorial -- metrics --tutorial react-v2 --module 2`                                                       |
| Validate scoped content and outgoing references    | `npm run tutorial -- validate --tutorial csharp-v2 --module 1`                                                     |
| Save a baseline and capture the final state        | `npm run tutorial -- snapshot --tutorial react-v2 --module 2 --out before.json` and repeat with `--out after.json` |
| Compare counts and verify retained IDs             | `npm run tutorial -- compare --before before.json --after after.json`                                              |
| Render the Markdown comparison and coverage report | `npm run tutorial -- report --before before.json --after after.json`                                               |
| Run focused tooling tests                          | `npm run tutorial:test`                                                                                            |

Every subcommand supports `--json`. Use `npm run --silent tutorial -- … --json` for JSON-only stdout. Only `snapshot` writes, to a new file in an existing directory. For an exported checkout pass `--revision SHA` to record the known source revision. Snapshots capture on-disk content, which can include uncommitted edits. Capture from a clean, pinned revision when attributing results to a commit. Scoped snapshots record both module-scope metrics and whole-tutorial totals. Comparisons fail on incompatible scope or measurement rules, or a removed stable ID in scope. JSON lists every added or removed ID. A whole-tutorial comparison can identify removed modules. Stable ID checks cover curriculum and content nodes, stored practices and assessments. Review ID reuse, example position, solution correctness and instructional quality separately.

## Configuration and diagnostic rules

The tutorial registry in `src/app/tutorials.json` discovers all tutorials. Each registered `curriculum.json` supplies module order, IDs, status and file references. [tutorial-development.json](../../../avjn-tutorials/docs/tutorial-development.json) defines shared advisory coverage thresholds, tutorial overrides, existing editorial word profiles, targets and checkpoint references. Use stable IDs for checkpoint and target scopes. Keep content inventories in the curriculum and measured progress in snapshots or generated reports.

All metrics expose explanation-and-pitfall words and the T01 wider count that includes prompts and hints. Both exclude code, headings, introductions, visual data and assessments. React’s T01 target selects its classified bucket. The TypeScript target uses prose-only counts for its first 16 modules. Example counts exclude recognizable solution titles. Numbered consecutive tasks in a single prompt count separately. Solution detection uses the existing `Solution N` and `Exercise N solution` titles and checks for an authored code block and matching ordinal. Review nonstandard prose or titles manually. Coverage and potential unpaired fences are advisory. Scoped reference validation still indexes the tutorial’s target IDs so links into other modules can resolve. Full `npm run validate:content` also checks other tutorials, app strings and update history.

## Completion report standard

Return one concise, copyable Markdown code block. Include status and scope, added or changed files and reused inputs, before/after instructional counts for each assigned module and the whole tutorial, coverage or ID findings, validations and any limitations, final feature and dev SHAs, and workflow initiation when applicable. Use the generated report for measured data and record validation and deployment evidence from the actual run.
