# Data contracts

Source baseline: see [INDEX.md](INDEX.md). Primary references are frontend `src/types/curriculum.ts`, `lesson.ts`, `assessment.ts`, `features/visuals/visualModel.ts`, and `docs/CONTENT-GUIDE.md`. All paths in this paragraph are relative to avjn-tutorials.

## Tutorial structure

`src/app/tutorials.json` registers tutorials; `public/content/<id>/curriculum.json` defines version, title and ordered module/lesson/topic outlines. Modules link to contentFile, quizFile and interviewFile, and may specify topicPractice, outlineOnly and checked. A module's lesson file is a tree: module → lesson → topic → section → subsection. Stable dotted IDs and parentId connect nodes. Branches have children, optional introduction and lesson goal; the module root parentId is null. Subsections have explanation, codeExamples, pitfalls, exercise, quiz, sources, and optional basic/declarations. Preserve IDs, source references and existing knowledge.

## Assessments

QuizFile: moduleId, quizzes, sources. Quiz: id, optional topicId, title, description, questions. Question: stable id, kind (single/multiple/trueFalse/output/bug), prompt, options, correct indices, explanation, relatedIds; output/bug require code. InterviewFile: moduleId, questions, sources. Interview question: id, optional topicId, question, answer, keyPoints, followUps, relatedIds, optional code. Topic practice requires topicId and coverage of topics; consult content guide for counts and numbering rules. Never reuse IDs associated with saved progress.

## Visuals

Optional visuals on sections/subsections are validated by visualModel.ts. Image: type=image, src (safe relative svg/png/webp path), alt. Diagram: type=diagram, definition, description; supported static Mermaid types only (flowchart, sequence, state, class, architecture), max 16000 characters, no active links or configuration directives. Chart: type=chart, chart=line/scatter/bar/pie, description, dataKind=illustrative/measured; measured data requires measurement provenance. Line/scatter use named series with finite x/y points; bar uses categories and matching finite values; pie uses nonnegative slices with at least one positive value. Optional title/caption. Check validator for exact limits and runtime behavior.

## API/database boundary

Frontend `src/app/data/types.ts` defines ListedTutorial with optional contentHash/contentFiles. API fallback can mark module/assessment files fromFiles. Database schemas and sync/export scripts define relational contracts. For changes to database-backed tutorials verify compatibility with sync; static-only tutorials do not imply database support for every new JSON field. Never assume round-trip support for new visuals without checking the sync/export implementation.

## Validation

Use `npm run validate:content` from avjn-tutorials for content and cross-reference checks; consult existing tests and content guide for examples. For database contract changes, consider `dotnet run database/sync/Sync.cs -- --check` from root. Preserve application code for JSON-only assignments unless separately authorized.
