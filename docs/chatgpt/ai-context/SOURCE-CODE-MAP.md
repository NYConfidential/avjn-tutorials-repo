# Source code map

Source baseline: see [INDEX.md](INDEX.md). Paths below are relative to repository root; frontend shorthand is `avjn-tutorials/`.

| Concern | Starting path |
| --- | --- |
| App shell | `avjn-tutorials/src/App.tsx`, `App.css` in the same directory |
| Tutorial catalog | `avjn-tutorials/src/app/tutorials.json`, `tutorials.ts` |
| State and storage | `avjn-tutorials/src/app/store.ts`, `storage.ts`, `hooks.ts` |
| Source selection and loading | `avjn-tutorials/src/app/content.ts`, `data/source.ts`, `data/chosen.ts`, `data/fromApi.ts`, `data/api.ts` (data paths relative to src/app) |
| Reader presentation | `avjn-tutorials/src/features/lessons/`, `content/`, `curriculum/`, `outline/`, `layout/` (feature siblings) |
| Reader behavior | `avjn-tutorials/src/features/navigation/`, `search/`, `bookmark/`, `progress/`, `refs/`, `narration/` |
| Assessments | `avjn-tutorials/src/features/assessments/`, `quiz/`, `src/types/assessment.ts` (under frontend) |
| Shared UI | `avjn-tutorials/src/components/`, `src/forms.css`, `src/app/screen.ts` |
| Visuals | `avjn-tutorials/src/features/visuals/visualModel.ts`, `TutorialVisuals.tsx`, `TutorialVisual.tsx`, `TutorialChart.tsx`, `TutorialDiagram.tsx`, `TutorialImage.tsx` (siblings) |
| Tutorial data | `avjn-tutorials/public/content/<id>/`, `src/types/{curriculum,lesson,assessment}.ts` |
| Content tooling | `avjn-tutorials/scripts/validate-content.cjs`, `check-refs.mjs`, `content-hash.mjs` (siblings) |
| Build and quality | `avjn-tutorials/package.json`, `eslint.config.js`, `scripts/check-budget.mjs` |
| Tests | Colocated frontend unit tests, `avjn-tutorials/src/test/`, `avjn-tutorials/tests/e2e/` |
| ASP.NET API | `AvjnTutorials.Api/Program.cs`, `Controllers/`, `Data/`, `Caching/ContentCaching.cs`, `OwnerOnly.cs`, `VisitorLimit.cs` (API-relative) |
| Database | `database/AvjnTutorials.sqlproj`, `content/`, `reader/`, `sync/Sync.cs`, `export/Export.cs`, `migrate/Migrate.cs` (database-relative) |
| Azure Functions | `api/src/functions/{negotiate,sync,themes,usage}.js`, `api/notify.js` |
| Deployment | `.github/workflows/{deploy,api,database,sync}.yml` |

This is a navigation map, not a complete component inventory. Inspect the affected directory before assuming a new component is required.
