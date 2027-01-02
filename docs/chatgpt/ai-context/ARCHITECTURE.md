# Architecture

Source baseline: see [INDEX.md](INDEX.md).

## System boundaries

- `avjn-tutorials/`: React 19, TypeScript 6, Vite 8, Redux Toolkit, Tailwind 4 and highlight.js at the reviewed baseline. Browser-based tutorial reader. Entry points: `src/App.tsx`, `src/app/store.ts`, `src/app/tutorials.json`.
- `AvjnTutorials.Api/`: ASP.NET Core .NET 10, EF Core SQL Server; controllers serve synchronized content, and owner-authorized theme writes. `Program.cs` configures CORS, visitor limiting, content caching, authorization and development-only OpenAPI/Swagger.
- `database/`: SQL project with content and reader schemas. `sync/Sync.cs` imports changed JSON, `export/Export.cs` compares round-trip data, `migrate/Migrate.cs` runs migrations. JSON is the editorial source of truth. Sync does not touch reader tables.
- `api/`: Azure Functions alongside the Static Web App. Deployment notices use Web PubSub; owner-only functions cover usage, sync initiation and theme writes. See `api/README.md`.

## Reading path

The tutorial registry identifies content directories and static-only tutorials. `src/app/data/source.ts` selects the API by default, with reader preference/query override; static-only tutorials force static selection when identified in the URL. `chosen.ts` loads JSON directly or lazily imports `fromApi.ts` for API-backed loading with file fallback. Review `content.ts`, `data/api.ts`, `data/fromApi.ts` for details. Database-backed content can lag repository JSON; hashes identify differences.

## Presentation and state

T07 reviewed the registry, reader selection and home page against pre-removal dev at `a078462f8d039aef8e9bc469c5ca1d0d3ec00f2c`. The catalog uses independent, initially closed disclosure headers. The expanded area holds the description, reader link and any source warning. The local registry supplies display names to both sources and uses only registered entries from the API and falls back to local metadata for missing entries. Explicit `csharp` and `react` reader links and original hash-only C# links show the catalog with a retirement notice. Saved bookmarks and progress remain in their original tutorial namespaces. See the [retirement record](../T07-Legacy-Tutorial-Retirement.md).

Feature directories separate curriculum, lessons, assessments, search, navigation, bookmarks, progress, settings and layout. Shared controls live under `src/components/`. `src/app/screen.ts` defines stacked layout at 800px and phone layout at 600px; check CSS and shared rules before changing responsive behavior. Preserve persisted reader IDs and preferences.

Reusable visuals (reviewed baseline commit adds them) live in `src/features/visuals/`. The lazy visual renderer validates data, renders images and SVG charts, and loads supported Mermaid diagram plugins on demand. Mermaid uses strict rendering and displays the generated SVG as an image, not interactive markup.

## Tutorial-specific presentation (targeted review)

The registry in `src/app/tutorials.json` defines the optional `exampleJumps` capability. All five registered tutorials use the shared numbered links. Claude and ChatGPT read the placements from static lesson files. React TypeScript V2 and TypeScript Tutorial each use static loading and topic practice. The tutorial query parameter selects the content root and namespaces bookmarks and assessment progress. A moved TypeScript link keeps the same hash and uses `tutorial=typescript`. Reader state saved under `react-v2` stays in that storage namespace. See [DATA-CONTRACTS.md](DATA-CONTRACTS.md) for examples and navigation contracts. T02S checked these behaviors against app source at `3090fc217cc78b409836f801c19ec39bbd011e40`.

## Boundaries to preserve

Do not bypass owner checks, rate limits, content validation or the existing database synchronization process. Do not infer secrets or operational configuration from documentation. Use the actual target revision for implementation details.

<!-- BEGIN GENERATED AI CONTEXT -->
## Generated runtime dependency inventory

From avjn-tutorials/package.json:

- `@fontsource-variable/atkinson-hyperlegible-next`: `^5.3.1`
- `@fontsource-variable/fira-code`: `^5.3.1`
- `@fontsource-variable/inter`: `^5.3.2`
- `@fontsource-variable/jetbrains-mono`: `^5.3.1`
- `@fontsource-variable/lexend`: `^5.3.1`
- `@fontsource-variable/literata`: `^5.3.1`
- `@fontsource-variable/source-code-pro`: `^5.3.2`
- `@fontsource-variable/source-serif-4`: `^5.3.2`
- `@mermaid-js/diagram-architecture`: `13.0.0`
- `@mermaid-js/diagram-class`: `13.0.0`
- `@mermaid-js/diagram-flowchart`: `13.0.0`
- `@mermaid-js/diagram-sequence`: `13.0.0`
- `@mermaid-js/diagram-state`: `13.0.0`
- `@mermaid-js/mermaid-base`: `13.0.0`
- `@mermaid-js/shared`: `^13.0.0`
- `@reduxjs/toolkit`: `^2.16.0`
- `@tailwindcss/vite`: `^4.3.5`
- `highlight.js`: `^11.13.0`
- `react`: `^19.3.1`
- `react-dom`: `^19.3.1`
- `react-redux`: `^9.3.2`
- `tailwindcss`: `^4.3.5`

This inventory does not infer dependency relationships or certify architecture.
<!-- END GENERATED AI CONTEXT -->
