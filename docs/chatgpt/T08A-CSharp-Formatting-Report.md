# T08A — C# readability and example placement

Baseline `96b36ef2a0f62ae36fe53f7bfc0eb267995cd40d`. Validated content revision `4fac07859093d11eb6bd69fcbac76ae571797a34`.

Applied the [approved subsection formatting](../../avjn-tutorials/docs/CONTENT-GUIDE.md#subsection-formatting) across C# M01–M30. The formatting pass checked 924 subsections and changed 863. It separated run-in labels, kept lists with their lead-ins, broke up dense passages, and used inline code where it fit the reader. It remapped existing example placements after the final prose boundaries, corrected all 37 subsections with out-of-order controls, and added short reading cues where needed. The comparisons verified that original prose remained in order and that all 1,854 example payloads and their order, stable IDs, exercises, assessments, and visuals were preserved.

## Instructional prose

C# increased from 380,455 to 380,975 words. The new words are labels and reading cues. React TypeScript remained at 303,650 prose words and 264,533 words under its separate T01 React-only measure.

| Stable module ID | Before | After | Change |
| --- | ---: | ---: | ---: |
| 1 | 14,779 | 15,034 | +255 |
| 2 | 16,175 | 16,209 | +34 |
| 3 | 12,183 | 12,196 | +13 |
| 4 | 7,651 | 7,725 | +74 |
| 5 | 11,811 | 11,811 | 0 |
| 6 | 10,698 | 10,703 | +5 |
| 7 | 8,932 | 8,932 | 0 |
| 8 | 14,891 | 14,891 | 0 |
| 9 | 15,229 | 15,229 | 0 |
| 10 | 7,539 | 7,539 | 0 |
| 11 | 12,525 | 12,525 | 0 |
| 12 | 13,733 | 13,737 | +4 |
| 13 | 10,679 | 10,679 | 0 |
| 14 | 47,084 | 47,102 | +18 |
| 15 | 26,002 | 26,010 | +8 |
| 16 | 17,764 | 17,764 | 0 |
| 17 | 8,909 | 8,909 | 0 |
| 18 | 4,126 | 4,126 | 0 |
| 19 | 3,049 | 3,049 | 0 |
| 20 | 20,053 | 20,070 | +17 |
| 21 | 17,021 | 17,021 | 0 |
| 22 | 9,172 | 9,172 | 0 |
| 23 | 12,342 | 12,342 | 0 |
| 24 | 13,554 | 13,591 | +37 |
| 25 | 2,732 | 2,769 | +37 |
| 26 | 3,468 | 3,468 | 0 |
| 27 | 9,684 | 9,684 | 0 |
| 28 | 5,743 | 5,743 | 0 |
| 29 | 11,709 | 11,709 | 0 |
| 30 | 11,218 | 11,236 | +18 |

## Validation

- C# scoped content and references passed with 349 resolved references. Repository-wide content validation passed with 398 resolved references and zero warnings. Lint, changed-file formatting, whitespace, production build, and first-screen budgets passed. The module 15 follow-up passed scoped validation and formatting.
- Headless Chromium passed 30 reader samples across M01, M06, M12, M14, and M15 at 290, 360, and 1440 CSS pixels in light and dark themes. The checks covered paragraph and list rendering, inline code, example order, deep links, collapse, and Back to Lesson with focus restoration.
- The sampled pages had 3 px of existing page overflow at 290 px. The sampled lesson text fit at all widths, with zero page overflow at 360 and 1440 px. During review, inline code styling on a long type name in M15 caused paragraph overflow at 290 px. The final text uses the full type name in regular prose, and the mobile recheck passed.
- The [tutorial playbook](ai-context/TUTORIAL-PLAYBOOK.md) supplied the baseline and comparison procedure. Review used static analysis across the full tutorial and representative browser samples.

The feature branch is ready for review. Integration and deployment require separate authorization.
