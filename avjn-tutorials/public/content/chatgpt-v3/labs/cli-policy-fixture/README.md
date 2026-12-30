# Lab · Observe Codex command rule decisions without invoking a model

Use Node.js 22 or newer and an approved Codex CLI binary. Tested with Codex CLI 0.180.0 on Linux. Run from the fixture directory.

```sh
codex --version
codex exec --help
node test-execpolicy.mjs codex
```

Pass an absolute executable path as the last argument if the CLI is installed in a disposable directory. On Windows, pass the native codex.exe path if the package uses a .cmd launcher. The first two commands inspect the client. The script invokes the static execpolicy checker with the provided fixture. It sends no chat request or API call and does not execute the synthetic fixture-reporter argument.

Expected final lines:

```text
PASS read-summary allow
PASS publish-summary forbidden
PASS unknown no matching rule
```

Inspect an individual result with:

```sh
codex execpolicy check --rules review.rules -- fixture-reporter publish-summary
```

The checker performs its operation successfully and returns JSON with decision forbidden. Its exit code is separate from the evaluated decision. The unmatched fixture has an empty matchedRules list and no decision. The lab validates static rule matching only. Runtime use depends on the active configuration layers, trust, sandbox and approval policy. The fixture does not install rules. Keep the rules file in the lab directory and remove any disposable copies after testing.
