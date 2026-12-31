# AI context maintenance

From the `avjn-tutorials/` application directory, run:

- `npm run ai:context:refresh` — regenerate factual sections in the five knowledge files.
- `npm run ai:context:check` — read-only; exit 0 means current, 1 means stale or execution error, 2 means generated facts are current but semantic review is still needed.
- `npm run ai:context:test` — isolated temporary Git repository regression test (Node built-ins only).

Use a complete Git history containing the manual review baseline in INDEX.md. The script reads the working tree, including nonignored untracked files, and compares monitored source paths against the manual baseline. It does not perform a Git fetch, commit, push or deployment. It needs Node.js and Git; no extra dependencies, authentication or AI API.

Generated sections are delimited by HTML comments. Outside those sections, manual prose is preserved (line endings normalized when writing). PROJECT-INSTRUCTIONS.md is never modified. Review the Git diff before committing. Unchanged inputs produce no writes. Changes to content prose alone do not trigger semantic review, but registry and content-file inventories are refreshed.

When semantic changes are listed, use ChatGPT Work/Codex or a human reviewer to examine those paths, revise the affected narrative, and only then update the manual source baseline in INDEX.md and the corresponding snapshot in DEVELOPMENT-STATE.md. Run refresh again. Do not simply advance the baseline to silence the warning.

The script deliberately does not install a Git hook, alter CI gates, or invoke an AI service. It uses a shared implementation for refresh and check to prevent drift.

## Automatic dev refresh

The independent GitHub Actions workflow `.github/workflows/ai-context.yml` runs after pushes to dev other than AI-context-only changes, or via manual dispatch on dev. It checks out the latest dev, runs the regression test and refreshes factual inventories without npm installation. It stages only the five generated-knowledge documents and pushes only if they changed. It uses the built-in GitHub Actions token with contents write permission; repository rules must permit that push. The workflow serializes refresh runs and retries non-fast-forward races against the latest dev, never force-pushing. Bot pushes using the built-in token do not recursively trigger normal push workflows. Azure deployment excludes ChatGPT documentation-only and refresh-workflow-only changes. The existing local Git commands are unchanged.

A refresh failure is reported in GitHub Actions independently of Azure deployment. Semantic review warnings still require an authorized reviewer; generated facts are not a certification of manual prose.
