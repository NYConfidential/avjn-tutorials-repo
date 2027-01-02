# T04A — Advanced React M09–M12

Completed 12 lessons and 126 technical subsections. Each subsection has three worked examples and two exercises with separately titled reference solutions. The update preserves existing example positions, stable IDs and topic assessment sets. It adds 37 module, lesson and topic introductions, descriptive subheadings, shorter paragraphs, and stepwise lab and review procedures. The visual pass produced 24 inline visuals.

| Module                                     | Lessons | Subsections | Worked examples | Solved exercises | Quiz questions | Interview questions | Diagrams | Charts | Tables |
| ------------------------------------------ | ------: | ----------: | --------------: | ---------------: | -------------: | ------------------: | -------: | -----: | -----: |
| M09 Advanced TypeScript Patterns for React |       3 |          35 |             105 |               70 |             70 |                  40 |        2 |      0 |      2 |
| M10 Rendering Internals and Performance    |       3 |          34 |             102 |               68 |             70 |                  45 |        2 |      2 |      3 |
| M11 Server Rendering and Frameworks        |       3 |          30 |              90 |               60 |             62 |                  40 |        3 |      0 |      4 |
| M12 Security and Authentication            |       3 |          27 |              81 |               54 |             60 |                  40 |        3 |      0 |      3 |
| **Total**                                  |  **12** |     **126** |         **378** |          **252** |        **262** |             **165** |   **10** |  **2** | **12** |

## Instructional words

The standard tutorial report reads the [before snapshot](t04a/before.json) and [after snapshot](t04a/after.json). Instructional words include explanations, pitfalls, prompts and hints across all classifications. The original T01 React ledger selects only the React classification, which excludes M09 and M12 under the existing configuration. The baseline snapshot was saved before edits at `4ff716f`. The final content snapshot identifies `db44af46e49b4720904a54a0ab4b436e71b7e9c7`. Formatting preserved the before snapshot's JSON values.

| Scope            | Instructional words before → after |           Growth | T01 React words before → after |           Growth |
| ---------------- | ---------------------------------: | ---------------: | -----------------------------: | ---------------: |
| M09              |                    13,762 → 16,791 |  +3,029 (22.01%) |                          0 → 0 |                0 |
| M10              |                    14,422 → 22,571 |  +8,149 (56.50%) |                 9,155 → 14,752 |  +5,597 (61.14%) |
| M11              |                    12,249 → 19,674 |  +7,425 (60.62%) |                12,249 → 19,674 |  +7,425 (60.62%) |
| M12              |                     8,918 → 12,792 |  +3,874 (43.44%) |                          0 → 0 |                0 |
| Assigned modules |                    49,351 → 71,828 | +22,477 (45.55%) |                21,404 → 34,426 | +13,022 (60.84%) |
| Overall React V2 |                  296,031 → 318,508 |  +22,477 (7.59%) |              230,443 → 243,465 |  +13,022 (5.65%) |

This increment meets the roadmap's approximate 13,000-word rendering and server allocation. React V2 needs 29,748 additional T01 React words to reach 273,213. The M12–M13 estimate spans both modules. M12 adds 3,874 instructional words in the shared classification.

## Verification and scope

- Scoped and full content validation passed. Full validation resolved 760 cross-references and reported three pre-existing C# V1 references in M14 and M19. The baseline file comparison verified both referenced C# lesson files were byte-identical.
- Lint, TypeScript and Vite build, first-screen budgets, changed-file Prettier and Git diff checks passed. The snapshot comparison retained the recorded stable IDs. A separate object comparison verified existing example order and contents in all 126 subsections.
- TypeScript parsing checked 340 new JavaScript or TypeScript blocks. Strict TypeScript checked 46 standalone solution fixtures. Twelve local execution groups passed, covering typed settings, tabs server markup, a worker protocol, chunked export, streamed shell and 404, initial hydration markup, durable webhook admission, origin filtering, CORS, CSRF, refresh and telemetry projection.
- Optional unit, integration and browser suites were deferred. Profiler and browser hydration recordings, framework-specific lab execution and hosted verification are learner-run procedures. New code includes contextual snippets and file maps. Execution evidence is limited to the named fixtures.
- Changed paths are the four assigned lesson JSON files, two snapshots, this report and the roadmap. Topic assessments and earlier and later modules remain byte-identical. The independent automation owns generated inventory refresh.
- Remote lesson checkpoints in lesson order are M09 `b14806a`, `992b062`, `441b051`, M10 `8774a14`, `2f08234`, `b9d25b8`, M11 `b07bac6`, `82fd380`, `2689c1e`, and M12 `7a5a824`, `c3e84b1`, `be7e8f1`. Subsequent commits refine fixtures, examples and introductions.

Platform references for the learner fixtures include the [React server APIs](https://react.dev/reference/react-dom/server), [React static APIs](https://react.dev/reference/react-dom/static), [React Server Functions](https://react.dev/reference/rsc/server-functions), [Next.js Cache Components revalidation](https://nextjs.org/docs/app/getting-started/revalidating), [MDN CSRF protection](https://developer.mozilla.org/en-US/docs/Web/Security/Attacks/CSRF), and [OWASP CORS guidance](https://cheatsheetseries.owasp.org/cheatsheets/CORS_Security_Cheat_Sheet.html).
