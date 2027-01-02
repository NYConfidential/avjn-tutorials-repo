# Source code map

Source baseline: see [INDEX.md](INDEX.md). Paths below are relative to repository root; frontend shorthand is `avjn-tutorials/`.

| Concern | Starting path |
| --- | --- |
| App shell | `avjn-tutorials/src/App.tsx`, `App.css` in the same directory |
| Tutorial catalog | `avjn-tutorials/src/app/tutorials.json`, `tutorials.ts` |
| State and storage | `avjn-tutorials/src/app/store.ts`, `storage.ts`, `hooks.ts` |
| Source selection and loading | `avjn-tutorials/src/app/content.ts`, `data/source.ts`, `data/chosen.ts`, `data/fromApi.ts`, `data/api.ts` (data paths relative to src/app) |
| Reader presentation | `avjn-tutorials/src/features/lessons/`, `content/`, `curriculum/`, `outline/`, `layout/` (feature siblings) |
| Example presentation | `avjn-tutorials/src/app/tutorials.json` (`exampleJumps`), `src/app/tutorials.ts`, `src/features/lessons/SubsectionView.tsx` (frontend-relative paths after registry) |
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
| AI knowledge refresh | `.github/workflows/ai-context.yml`, `docs/chatgpt/scripts/refresh-context.mjs`, `docs/chatgpt/ai-context/` |

Example activation and refresh workflow entry points reviewed at `41a0dd78555a61fdbdcb3ca95a083f7128fbc6b1`; other entries retain their existing review baseline. This is a navigation map, not a complete component inventory. Inspect the affected directory before assuming a new component is required.

<!-- BEGIN GENERATED AI CONTEXT -->
## Generated frontend directory inventory

Counts exclude colocated test/spec files. Each directory is grouped at its listed level.

| Path | Files |
| --- | ---: |
| `avjn-tutorials/src/app/` | 11 |
| `avjn-tutorials/src/app/data/` | 7 |
| `avjn-tutorials/src/components/` | 20 |
| `avjn-tutorials/src/components/headerColor/` | 16 |
| `avjn-tutorials/src/components/searchBox/` | 4 |
| `avjn-tutorials/src/features/assessments/` | 19 |
| `avjn-tutorials/src/features/bookmark/` | 8 |
| `avjn-tutorials/src/features/code/` | 13 |
| `avjn-tutorials/src/features/content/` | 4 |
| `avjn-tutorials/src/features/curriculum/` | 12 |
| `avjn-tutorials/src/features/discuss/` | 5 |
| `avjn-tutorials/src/features/home/` | 4 |
| `avjn-tutorials/src/features/layout/` | 4 |
| `avjn-tutorials/src/features/lessons/` | 25 |
| `avjn-tutorials/src/features/narration/` | 5 |
| `avjn-tutorials/src/features/navigation/` | 5 |
| `avjn-tutorials/src/features/options/` | 34 |
| `avjn-tutorials/src/features/outline/` | 6 |
| `avjn-tutorials/src/features/practices/` | 5 |
| `avjn-tutorials/src/features/progress/` | 2 |
| `avjn-tutorials/src/features/quiz/` | 2 |
| `avjn-tutorials/src/features/refs/` | 4 |
| `avjn-tutorials/src/features/search/` | 24 |
| `avjn-tutorials/src/features/settings/` | 12 |
| `avjn-tutorials/src/features/testStatus/` | 3 |
| `avjn-tutorials/src/features/usage/` | 2 |
| `avjn-tutorials/src/features/visuals/` | 9 |
| `avjn-tutorials/src/features/warnings/` | 8 |
| `avjn-tutorials/src/types/` | 5 |
<!-- END GENERATED AI CONTEXT -->
