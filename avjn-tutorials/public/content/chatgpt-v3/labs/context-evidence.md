# Lab · Verify context reach with disposable identifiers

Use Node.js 22 or later and run the examples from this labs folder. No network is required for the evaluator. An eligible ChatGPT workspace and authorization to create disposable projects are needed for the optional live experiment.

```sh
node context-evidence.mjs --self-test
node context-evidence.mjs context-fixture.json
```

The first command checks a positive control, a foreign identifier, an abstention and a rejected invalid fixture. The second outputs:

```json
{
    "observedExpected": true,
    "observedOther": false
}
```

1. Copy the fixture locally and substitute a synthetic answer or an actual response from your disposable project test. Choose A or B to identify the project under review.
2. Confirm a positive control identifies the expected value. Use a separate assessment when the expected answer should be an abstention. The lab exits with code 2 if the expected identifier is missing or the other project's identifier appears.
3. Use malformed input to observe exit code 1. In an operational live test, capture the project memory setting, instructions, visible sources and selected account conditions separately. The Node.js check only scores the provided answer text. It cannot establish the provider's source path or retention policy.
4. Keep any copied fixtures away from production data. Remove only your own disposable projects and files after recording the results.

Use the same negative controls in a baseline and candidate evaluation. Record what source evidence the UI provided independently of the Node.js outcome.
