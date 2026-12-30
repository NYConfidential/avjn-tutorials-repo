# Lab · Reconcile an artifact against its source

Run from this labs directory with Node.js 22 or newer. The files use synthetic integer cents and stable row IDs. No credential, account or network access is required.

```sh
node reconcile-artifact.mjs --self-test
node reconcile-artifact.mjs artifact-source.json artifact-incorrect.json
```

The self-test should pass three cases. The second invocation should exit with code 2 and show missing B, extra C, and A with 4,600 expected cents and 5,400 actual cents. Both files aggregate to 5,400 cents. This is the deliberate negative case.

1. Make a disposable copy of artifact-incorrect.json.
2. Change A to 4,600 and replace C with B at 800 cents. Retry with the corrected copy. The tool should print empty missing, extra and mismatch arrays and exit with code 0.
3. Add a duplicate ID to the copy. The tool should reject it with exit code 1. Record which invariant failed and remove your test copy.

Transfer the same validation design to a real report only after defining stable row keys, units, rounding policy and expected duplication semantics. A verified numeric comparison does not validate narrative or marginal notes, which need their own source and sign-off.
