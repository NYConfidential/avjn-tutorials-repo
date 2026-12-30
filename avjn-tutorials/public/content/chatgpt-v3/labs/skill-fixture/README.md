# Lab · Verify a release-review skill's evidence contract

Run from this directory with Node.js 22 or newer. The fixture requires no credential, network or repository write. Its SKILL.md is an instructional example and does not require installation for the local test.

```sh
node check-review-record.mjs --self-test
node check-review-record.mjs evidence.json
```

The first command checks a complete result, a blocked check, a duplicate and an invalid revision. The example returns a candidate, readyForReview false and an open authenticated browser check. Change the blocked check to passed in a disposable copy to confirm readyForReview becomes true. This contract describes review readiness. Release remains a separate authorization.

For authorized activation testing, install or create a disposable copy in the permitted host using its documented controls. Test an explicit invocation of review-release-evidence, an implicit invocation with valid release evidence, and an unrelated writing request that should not select it. Compare results with the checker and record the client, permissions, output and any unexpected effects. The local checks establish fixture behavior. They do not establish activation behavior. Remove only your disposable installation when done.
