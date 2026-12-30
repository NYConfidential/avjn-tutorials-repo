# Lab · Verify the checkout before reviewing work

**Prerequisites.** Git 2.28 or newer and Node.js 22 or newer. Use the shell in the environment whose checkout you intend to verify. From the application checkout, enter `public/content/chatgpt-v3/labs`.

```sh
node review-provenance.mjs --self-test
```

Expected output:

```text
PASS clean checkout and expected revision
PASS mismatched revision
PASS dirty checkout
```

The self-test creates an isolated temporary Git repository with synthetic data and removes only that fixture on exit. It makes no network requests and requires no credentials.

1. Obtain an expected full commit SHA from the review request, then independently record the checkout path. Invoke `node review-provenance.mjs --inspect <checkout> <expected-full-sha>`, substituting the real arguments. Quote paths containing spaces.
2. Compare `root`, `branch`, `revision`, `matchedRevision` and `dirty` against the review request. Report a detached HEAD as `HEAD` and identify whether this is intentional.
3. Repeat the inspection with a made-up SHA of the same length. Expect a JSON record with `matchedRevision: false` and exit code 2. Verify the actual checkout has not changed.
4. If the review request also requires a remote push, compare the destination branch's advertised SHA through an authorized read. Local inspection does not contact the network.

Exit codes: 0 for an expected clean checkout, 2 for a dirty or mismatched checkout, 1 for a failed Git operation, and 64 for incorrect invocation. Record the command, actual exit code and read-back evidence. Redact local paths before sharing externally when they identify a person or sensitive project.
