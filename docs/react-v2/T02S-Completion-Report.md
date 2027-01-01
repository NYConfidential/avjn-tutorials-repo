# T02S — Tutorial Separation

Integrated content originated at the T02D baseline `c22b315`. The reviewed dev checkout was `3090fc217cc78b409836f801c19ec39bbd011e40`.

| Tutorial | Content directory | Published modules | Instructional words |
| --- | --- | ---: | ---: |
| TypeScript Tutorial | `avjn-tutorials/public/content/typescript/` | 16 (chapter numbers 1–16, stable IDs 17–32) | 78,614 |
| React TypeScript V2 | `avjn-tutorials/public/content/react-v2/` | 16 (IDs 1–16) | 188,423 React-only |

TypeScript words follow the T02 prose scope (explanations and pitfalls). React words follow the original T01 classification and counting scope, including the baseline exercise prompts and hints. React-only explanations and pitfalls account for 171,561 words. The 247,616 total T01 React-curriculum words include 27,121 legacy language words, 1,515 mixed words and 30,557 shared words. Future React enrichment still targets 273,213 React-only words under T01 accounting.

## Content preservation

- Moved 16 lesson trees, 16 quiz files and 16 interview files. The 48 payloads match dev apart from the 16 numbered lesson-root titles. The TypeScript course contains 32 lessons, 32 topics, 99 subsections, 375 instructional examples, 198 exercise tasks and 198 reference solutions.
- Preserved 99 inline visuals (53 tables, 36 diagrams and 10 charts), 32 quizzes containing 223 questions, and 160 interview questions with 160 follow-ups. The transferred visuals are embedded data.
- React M09 is **Advanced TypeScript Patterns for React**. Three lesson headings and eight topic headings now organize the existing material around props and UI state, public component and hook APIs, and JSX and build boundaries. The module, lesson and topic introductions explain the React application and point to companion TypeScript chapters by name. All 35 subsections, 59 examples, exercises and assessments retain their original payloads and IDs. Typed React components, props, hooks, events, state and generic APIs remain in the course. The registered React default is TSX. Explicit language labels are retained for examples that teach other file formats or interoperability.
- The React V1 and C# V2 trees and all unrelated tutorial content are byte-identical to the reviewed dev checkout.

## Navigation and reader state

Both tracks use the shared static loader, topic practice and numbered example controls. The independent TypeScript directory supplies the reader’s empty shared type and description maps. TypeScript titles are numbered 1–16. The renderer bases the M17–M32 badges and dotted addresses on the stable IDs.

Existing React URLs and bookmark and progress keys still identify the same tutorial and React IDs. For a browser bookmark or deep link to a moved TypeScript lesson, change `tutorial=react-v2` to `tutorial=typescript` and keep the entire hash, including any example or question suffix. For example, `/?tutorial=typescript#/17.1.1.1.1-example-1` opens the original example. The app stores one bookmark and separate assessment progress for each tutorial ID. A moved lesson's in-app bookmark and progress stay in the old React store and require a new bookmark or a separately authorized state migration. Content references within each tutorial resolve in their own namespace.

## Validation and delivery

- Content and reference validation passed with zero schema warnings and 760 resolved references. Three pre-existing C# references remain unresolved.
- Production-preview Chromium checks passed at 360, 800 and 1440 CSS pixels for both readers. The checks covered the catalog, lesson and example deep links, numbered jumps, Back to Lesson, browser Back, scroll restoration, automatic collapse and horizontal fit. The sample also rendered a transferred table and checked bookmark namespace isolation.
- Lint, production build, bundle budget and scoped JSON formatting checks passed. Optional test suites were skipped.
- Compared the transferred files and React content with the pinned baseline. Verified stable IDs, outline order, instructional word counts, assessment identity and the restricted change scope.
- Updated the proposed curriculum, implementation roadmap, and repository architecture, data contract and development-state notes. Generated inventories are handled by the existing refresh workflow.
- Remote feature checkpoints: `18589154c472ec0f96be4c5014aa55bf1f98113f` for the moves and registration, and `5f846804d386952ef5086b66e61420da85d79439` for the display numbering and M09 editorial changes.
- The dev push triggers Azure Static Web Apps CI/CD. The Work session ends at confirmed initiation. Deployment status is recorded in the task handoff.
