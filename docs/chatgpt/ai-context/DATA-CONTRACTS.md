# Data contracts

Source baseline: see [INDEX.md](INDEX.md). Primary references are frontend `src/types/curriculum.ts`, `lesson.ts`, `assessment.ts`, `features/visuals/visualModel.ts`, and `docs/CONTENT-GUIDE.md`. All paths in this paragraph are relative to avjn-tutorials.

## Tutorial structure

`src/app/tutorials.json` registers tutorials; `public/content/<id>/curriculum.json` defines version, title and ordered module/lesson/topic outlines. Modules link to contentFile, quizFile and interviewFile, and may specify topicPractice, outlineOnly and checked. A module's lesson file is a tree: module → lesson → topic → section → subsection. Stable dotted IDs and parentId connect nodes. Branches have children, optional introduction and lesson goal; the module root parentId is null. Subsections have explanation, codeExamples, pitfalls, exercise, quiz, sources, and optional basic/declarations. Preserve IDs, source references and existing knowledge.

TypeScript uses the static content root `public/content/typescript/` and retains module IDs 17–32. The curriculum orders them 1–16, and the module titles carry those reader-facing chapter numbers. TypeScript reader badges and cross-reference labels use the ordered curriculum module number with two digits. Cross-reference targets and saved state use the original IDs. React TypeScript uses its own static root and retains modules 1–16. Both tutorials use topic IDs to associate assessments and the existing example collection to present separately titled exercise solutions. See the [T02S report](../../react-v2/T02S-Completion-Report.md) for inventories and link migration. The static module loader always requests `types.json`. Supply an empty object there and in `descriptions.json` for tutorials with no shared type declarations.

## Assessments

QuizFile: moduleId, quizzes, sources. Quiz: id, optional topicId, title, description, questions. Question: stable id, kind (single/multiple/trueFalse/output/bug), prompt, options, correct indices, explanation, relatedIds; output/bug require code. InterviewFile: moduleId, questions, sources. Interview question: id, optional topicId, question, answer, keyPoints, followUps, relatedIds, optional code. Topic practice requires topicId and coverage of topics; consult content guide for counts and numbering rules. Never reuse IDs associated with saved progress.

## Example navigation

The optional `exampleJumps` flag in `src/app/tutorials.json` enables numbered jumps and hides the subsection skip button. C#, React TypeScript and TypeScript enable it. The shared renderer places each jump after the explanation by default. Optional `codeExamples[].linkAfter` places it after a one-based, blank-line-separated explanation block. Static content validation checks the block exists. Example deep links and reader history expand the target. An expanded example uses the Quiz panel's back-badge style for its floating **Back to Lesson** button. The button stays within the example as the reader scrolls and returns them to the jump's saved position. An expanded example that has been visible collapses when it leaves the viewport. That collapse is local to the current view. The navigation implementation was reviewed for T01R against dev at `6f5e0b9581f2e863527d2388d22b0c63bdf45f1f`.

## Visuals

Optional visuals on sections/subsections are validated by visualModel.ts. Image: type=image, src (safe relative svg/png/webp path), alt. Diagram: type=diagram, definition, description; supported static Mermaid types only (flowchart, sequence, state, class, architecture), max 16000 characters, no active links or configuration directives. Chart: type=chart, chart=line/scatter/bar/pie, description, dataKind=illustrative/measured; measured data requires measurement provenance. Line/scatter use named series with finite x/y points; bar uses categories and matching finite values; pie uses nonnegative slices with at least one positive value. Table: type=table, description, two to six column headings and up to 40 rows of matching width. The table renderer uses first-column values as row headings. All types accept a title and caption. See [visual authoring guidance](../../../avjn-tutorials/docs/CONTENT-GUIDE.md#tutorial-visuals) for placement and data provenance.

The runtime and content checks use the same code-defined schema in `visualModel.ts`. Local asset existence is checked by `validate-content.cjs`. Browser verification is needed for Mermaid syntax and rendering because the schema checks the allowed static subset without running the diagram compiler. The visual renderer, Mermaid core and individual diagram plugins load on demand.

Visual contract reviewed on dev at `ff812ef9148fdd16c8ac25620c0cdb0bb39853ac` and updated with the C# Tutorial V2 visual-controls change. The shared manual knowledge baseline is unchanged.

## API/database boundary

Frontend `src/app/data/types.ts` defines ListedTutorial with optional contentHash/contentFiles. API fallback can mark module/assessment files fromFiles. Database schemas and sync/export scripts define relational contracts. For changes to database-backed tutorials verify compatibility with sync; static-only tutorials do not imply database support for every new JSON field. Never assume round-trip support for new visuals without checking the sync/export implementation.

## Authoring boundaries

Educational content changes may include JSON and relative SVG/PNG/WebP assets within the authorized tutorial directory. For React V2, keep instructional examples and separately titled exercise solutions distinct in counts; use numbered tasks within the existing exercise field, without introducing schema fields. Preserve stable IDs and validate references before integration. The T02D review covers the authoring conventions above. The registry flag and activation condition were rechecked at `41a0dd78555a61fdbdcb3ca95a083f7128fbc6b1`.

## Validation

Use `npm run validate:content` from avjn-tutorials for content and cross-reference checks; consult existing tests and content guide for examples. For database contract changes, consider `dotnet run database/sync/Sync.cs -- --check` from root. Preserve application code for JSON-only assignments unless separately authorized.

<!-- BEGIN GENERATED AI CONTEXT -->

## Generated contract declaration index

Names detected in exported TypeScript declarations (not a schema parser):

- `avjn-tutorials/src/types/curriculum.ts`: `Curriculum`, `CurriculumLesson`, `CurriculumModule`, `CurriculumTopic`
- `avjn-tutorials/src/types/lesson.ts`: `BranchLevel`, `BranchNode`, `CodeExample`, `ContentLevel`, `ContentNode`, `Exercise`, `ModuleContent`, `QuizQuestion`, `Source`, `SubsectionNode`, `TypeDeclaration`
- `avjn-tutorials/src/types/assessment.ts`: `AssessmentKind`, `AssessmentQuestion`, `InterviewFile`, `InterviewFollowUp`, `InterviewQuestion`, `QuestionKind`, `Quiz`, `QuizFile`
- `avjn-tutorials/src/features/visuals/visualModel.ts`: `ChartVisual`, `DiagramVisual`, `ImageVisual`, `Point`, `TableVisual`, `Visual`
- `avjn-tutorials/src/app/data/types.ts`: `ListedTutorial`

### Tutorial content inventory

| Tutorial   | Lesson JSON files | Quiz JSON files | Interview JSON files |
| ---------- | ----------------: | --------------: | -------------------: |
| csharp     |                27 |              27 |                   27 |
| csharp-v2  |                30 |              30 |                   30 |
| claude     |                23 |              23 |                   23 |
| react      |                16 |              16 |                   16 |
| react-v2   |                16 |              16 |                   16 |
| typescript |                16 |              16 |                   16 |
| chatgpt-v3 |                18 |              18 |                   18 |

<!-- END GENERATED AI CONTEXT -->
