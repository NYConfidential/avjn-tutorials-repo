# T07 — Legacy tutorial retirement

The before inventory was captured on clean dev at [a078462f](https://github.com/NYConfidential/avjn-tutorials-repo/tree/a078462f8d039aef8e9bc469c5ca1d0d3ec00f2c) with the generic tutorial catalog and snapshots. The instructional column uses the T01 all-classification profile, which includes explanation, pitfalls, prompts and hints. The React-only T01 totals were 188,423 for React V1 and 264,487 for the retained React TypeScript course.

| Tutorial ID       | Display name after T07 | Instructional words before | Instructional words after |
| ----------------- | ---------------------- | -------------------------: | ------------------------: |
| csharp            | Retired                |                    370,113 |                         — |
| react             | Retired                |                    247,616 |                         — |
| csharp-v2         | C#                     |                    423,411 |                   423,411 |
| claude            | Claude                 |                    169,351 |                   169,351 |
| react-v2          | React TypeScript       |                    345,029 |                   345,029 |
| typescript        | TypeScript             |                     86,001 |                    86,001 |
| chatgpt-v3        | ChatGPT                |                     48,856 |                    48,856 |
| **Catalog total** |                        |              **1,690,377** |             **1,072,648** |

## Content and history

- [C# V1 archive](https://github.com/NYConfidential/avjn-tutorials-repo/tree/a078462f8d039aef8e9bc469c5ca1d0d3ec00f2c/avjn-tutorials/public/content/csharp) contains 84 files, including 27 modules. C# reorganized material such as modern types, generics and advanced runtime topics across a different module structure. The archive keeps the original instructional wording, assessments and identifiers available for historical lookup.
- [React V1 archive](https://github.com/NYConfidential/avjn-tutorials-repo/tree/a078462f8d039aef8e9bc469c5ca1d0d3ec00f2c/avjn-tutorials/public/content/react) contains 51 files and 16 modules. Its enriched successor covers the same module-level progression. The independent TypeScript course contains the dedicated TypeScript curriculum.
- The two retired directories contained JSON files. No retained course referenced either directory. Shared resources, including C# code-width tables, serve retained tutorials and stay in place. The three broken references were internal to retired C# lessons, in modules 14 and 19. Historical reports and archived content remain available by revision.
- Explicit retired links and pre-catalog C# hash links open the selection page with a retirement notice. Readers can open the current course from there. Legacy hashes and saved bookmarks are never reinterpreted as IDs in the new edition. Retained course IDs, versions, bookmarks and progress use the existing routes and storage.
- Claude remains the API-backed catalog entry. The catalog drops legacy records returned by the database and displays the registered name. T07 changes the published reader and repository content. Database synchronization and deletion are separate operations.
