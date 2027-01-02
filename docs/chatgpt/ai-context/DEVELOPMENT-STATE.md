# Development state and workflow

Source baseline: `414bbf05bd60abb0ef5b9cc7d58253c33e07a86e` (dev); commit message: Add reusable tutorial visuals and pilot C# threading lessons. This snapshot is not a live branch inventory or release certificate.

## Tutorial catalog after T07

| ID         | Display name     | Source and capabilities                   |
| ---------- | ---------------- | ----------------------------------------- |
| csharp-v2  | C#               | Static, numbered examples                 |
| claude     | Claude           | API with static fallback                  |
| react-v2   | React TypeScript | Static, topic practice, numbered examples |
| typescript | TypeScript       | Static, topic practice, numbered examples |
| chatgpt-v3 | ChatGPT          | Static, topic practice                    |

The registry is `avjn-tutorials/src/app/tutorials.json`. See the [T07 retirement record](../T07-Legacy-Tutorial-Retirement.md) for the pre-removal revision and counts.

## Local workflow

Run frontend npm commands inside `avjn-tutorials/`. Current scripts: `npm ci`, `npm run dev:run` (strict port 5173), `npm run dev:network`, `npm run lint`, `npm run prettier:check`, `npm run validate:content`, `npm run build`, `npm run check:budget`, `npm test`, `npm run test:e2e`. The existing `git:check` chain checks dev branch, lint, content, formatting, build and budget; `git:all:in` guards clean dev, stops Vite, fetches/rebases, installs and checks. Do not use dev-specific scripts on feature branches without reviewing their guards. Check local uncommitted changes before any local work; cloud connector does not expose the Windows working tree.

Use [TUTORIAL-PLAYBOOK.md](TUTORIAL-PLAYBOOK.md) for registry-based tutorial discovery, scoped validation, counts and before/after reports. Run the full repository validation when the assignment requires it.

## Deployment

Root CLAUDE.md documents the user's explicit "Implement and deploy" approval for dev pushes; master is restricted. Follow active project instructions and explicit authorization. Never force push. `.github/workflows/deploy.yml` builds/deploys the Static Web App on applicable dev pushes and runs tests against the deployed site afterwards. ChatGPT documentation-only changes and the independent refresh workflow file are excluded by the Static Web App path filters. Mixed application/documentation changes still deploy. The independent AI context workflow refreshes generated knowledge after dev pushes without waiting for or blocking Azure. API/database workflows are separate; inspect their filters. Content synchronization is manually initiated using the site's Sync now function or the sync workflow, not automatically implied by a JSON push. See `api/README.md`, `database/README.md`.

## Work checkpoints and validation

For long assignments, use authorized remote feature branches and push completed modules or meaningful increments immediately, including partial checkpoints when necessary. Confirm remote persistence before proceeding. Integrate into dev only when authorized. For content-only work, skip optional local unit/integration/browser suites; retain mandatory content/reference checks, focused example verification and required repository checks. Do not bypass CI. Report unrelated existing warnings without expanding scope.

For an authorized deployment, the assignment ends at successful dev push and workflow initiation; do not wait for Azure or knowledge refresh or perform post-deployment checks. The existing Azure workflow itself still runs its configured live-site tests. Documentation-only changes confined to `docs/chatgpt/ai-context/` trigger neither push workflow under their reviewed filters. Workflow filters reviewed at `41a0dd78555a61fdbdcb3ca95a083f7128fbc6b1`.

## Maintenance decisions

Keep knowledge separate from runtime files; do not duplicate existing guides. Use focused validation proportional to the change. Recheck target ref, relevant source and workflow filters before an implementation or release. Update affected knowledge files with reviewed source revision and limitations. No standing authorization is granted by this document.

<!-- BEGIN GENERATED AI CONTEXT -->

## Generated tutorial registry and commands

| ID         | Title                     | Flags                     |
| ---------- | ------------------------- | ------------------------- |
| csharp     | C# Tutorial               | Default                   |
| csharp-v2  | C# Tutorial V2            | staticOnly                |
| claude     | Claude Tutorial           | Default                   |
| react      | React TypeScript Tutorial | topicPractice             |
| react-v2   | React TypeScript V2       | staticOnly, topicPractice |
| typescript | TypeScript Tutorial       | staticOnly, topicPractice |
| chatgpt-v3 | ChatGPT Tutorial          | staticOnly, topicPractice |

### npm commands

- `ai:context:check`: `node ../docs/chatgpt/scripts/refresh-context.mjs --check`
- `ai:context:refresh`: `node ../docs/chatgpt/scripts/refresh-context.mjs`
- `ai:context:test`: `node --test ../docs/chatgpt/scripts/refresh-context.test.mjs`
- `build`: `run-s -s typecheck build:vite`
- `build:vite`: `vite build`
- `check:budget`: `node scripts/check-budget.mjs`
- `dev`: `vite`
- `dev:browser`: `start chrome http://localhost:5173`
- `dev:network`: `vite --host 0.0.0.0 --port 5173 --strictPort`
- `dev:run`: `vite --port 5173 --strictPort`
- `dev:start`: `run-s -s dev:stop dev:browser dev:run`
- `dev:stop`: `kill-port 5173 \|\| cd .`
- `dev:wait`: `wait-on http-get://localhost:5173`
- `format:csharp`: `node scripts/format-csharp.mjs`
- `format:csharp:check`: `node scripts/format-csharp.mjs --check`
- `git:add`: `run-s -s git:branch git:add:run`
- `git:add:run`: `git add -A`
- `git:all:in`: `run-s -s dev:stop git:guard git:fetch git:pull npm:install git:check git:status`
- `git:all:in:status`: `run-s --print-label --print-name dev:stop git:guard git:fetch git:pull git:install git:check git:status`
- `git:all:out`: `run-s -s git:check git:add git:commit git:push git:status`
- `git:branch`: `node scripts/check-branch.mjs`
- `git:check`: `run-s -s git:branch lint validate:content prettier:check build check:budget`
- `git:commit`: `run-s -s git:branch git:commit:run`
- `git:commit:run`: `git commit`
- `git:fetch`: `run-s -s git:branch git:fetch:run`
- `git:fetch:run`: `git fetch origin`
- `git:guard`: `run-s -s git:branch git:guard:clean`
- `git:guard:clean`: `node scripts/guard-clean.mjs`
- `git:pull`: `run-s -s git:branch git:pull:run`
- `git:pull:run`: `git pull --rebase origin dev`
- `git:push`: `run-s -s git:branch git:push:run`
- `git:push:run`: `git push -u origin dev`
- `git:status`: `run-s -s git:branch git:status:show`
- `git:status:show`: `git status -sb`
- `git:switchToDev`: `git switch dev`
- `lint`: `eslint .`
- `lint:fix`: `eslint . --fix`
- `node_modules:delete`: `npx rimraf node_modules`
- `npm:install`: `npm ci`
- `prettier:check`: `prettier --check .`
- `prettier:fix`: `prettier --write .`
- `preview`: `vite preview`
- `test`: `vitest run`
- `test:coverage`: `vitest run --coverage`
- `test:e2e`: `playwright test`
- `test:e2e:install`: `playwright install chromium`
- `test:watch`: `vitest`
- `tutorial`: `node scripts/tutorial.mjs`
- `tutorial:test`: `node --test scripts/tutorial.test.mjs`
- `typecheck`: `tsc -b`
- `typecheck:tests`: `tsc -p tsconfig.test.json`
- `validate:content`: `node scripts/validate-content.cjs && node scripts/check-refs.mjs`

### Tooling dependencies

- `@eslint-react/eslint-plugin`: `^5.30.9`
- `@eslint/js`: `^10.0.1`
- `@playwright/test`: `^1.66.1`
- `@stylistic/eslint-plugin`: `^6.1.0`
- `@testing-library/dom`: `^10.4.2`
- `@testing-library/jest-dom`: `^8.0.0`
- `@testing-library/react`: `^16.3.3`
- `@testing-library/user-event`: `^14.6.15`
- `@types/node`: `^26.6.12`
- `@types/react`: `^19.3.3`
- `@types/react-dom`: `^19.3.0`
- `@vitejs/devtools`: `^0.9.2`
- `@vitejs/devtools-rolldown`: `^0.9.2`
- `@vitejs/devtools-vite`: `^0.9.2`
- `@vitejs/devtools-vitest`: `^0.9.2`
- `@vitejs/plugin-react`: `^6.3.1`
- `@vitest/coverage-v8`: `^5.1.2`
- `@vitest/ui`: `^5.1.2`
- `eslint`: `^10.17.0`
- `eslint-config-prettier`: `^10.1.0`
- `eslint-plugin-react-hooks`: `^7.1.1`
- `eslint-plugin-react-refresh`: `^0.5.8`
- `eslint-plugin-simple-import-sort`: `^12.1.0`
- `eslint-plugin-unused-imports`: `^4.1.0`
- `globals`: `^17.15.0`
- `jsdom`: `^31.3.0`
- `kill-port`: `^2.0.1`
- `npm-run-all2`: `^9.1.0`
- `prettier`: `^3.10.3`
- `typescript`: `~6.0.3`
- `typescript-eslint`: `^8.75.0`
- `vite`: `^8.4.3`
- `vitest`: `^5.1.2`
- `wait-on`: `^9.5.1`

<!-- END GENERATED AI CONTEXT -->
