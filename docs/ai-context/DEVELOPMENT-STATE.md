# Development state and workflow

Source baseline: `414bbf05bd60abb0ef5b9cc7d58253c33e07a86e` (dev); commit message: Add reusable tutorial visuals and pilot C# threading lessons. This snapshot is not a live branch inventory or release certificate.

## Verified catalog at baseline

| ID | Title | Source flag |
| --- | --- | --- |
| csharp | C# Tutorial | API/static choice |
| csharp-v2 | C# Tutorial V2 | staticOnly |
| claude | Claude Tutorial | API/static choice |
| react | React TypeScript Tutorial | topicPractice |
| chatgpt-v3 | ChatGPT Tutorial | staticOnly, topicPractice |

Registry: `avjn-tutorials/src/app/tutorials.json`. Previous tutorial versions and feature-branch work must be checked separately; absence from this catalog is not proof of deletion across all refs. Recent baseline adds reusable visuals and C# threading pilot. No independent runtime/build verification performed for this knowledge snapshot.

## Local workflow

Run frontend npm commands inside `avjn-tutorials/`. Current scripts: `npm ci`, `npm run dev:run` (strict port 5173), `npm run dev:network`, `npm run lint`, `npm run prettier:check`, `npm run validate:content`, `npm run build`, `npm run check:budget`, `npm test`, `npm run test:e2e`. The existing `git:check` chain checks dev branch, lint, content, formatting, build and budget; `git:all:in` guards clean dev, stops Vite, fetches/rebases, installs and checks. Do not use dev-specific scripts on feature branches without reviewing their guards. Check local uncommitted changes before any local work; cloud connector does not expose the Windows working tree.

## Deployment

Root CLAUDE.md documents the user's explicit "Implement and deploy" approval for dev pushes; master is restricted. Follow active project instructions and explicit authorization. Never force push. `.github/workflows/deploy.yml` builds/deploys the Static Web App on applicable dev pushes and runs tests against the deployed site afterwards. Root docs changes are not excluded by its current path filters, so they can trigger frontend deployment. API/database workflows are separate; inspect their filters. Content synchronization is manually initiated using the site's Sync now function or the sync workflow, not automatically implied by a JSON push. See `api/README.md`, `database/README.md`.

## Maintenance decisions

Keep knowledge separate from runtime files; do not duplicate existing guides. Use focused validation proportional to the change. Recheck target ref, relevant source and workflow filters before an implementation or release. Update affected knowledge files with reviewed source revision and limitations. No standing authorization is granted by this document.
