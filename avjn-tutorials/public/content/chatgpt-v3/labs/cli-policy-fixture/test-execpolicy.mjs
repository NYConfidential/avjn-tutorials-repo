import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const cli = process.argv[2] ?? "codex";
const rules = fileURLToPath(new URL("./review.rules", import.meta.url));

const cases = [
    ["read-summary", "allow"],
    ["publish-summary", "forbidden"],
    ["unknown", undefined],
];

for (const [action, expected] of cases) {
    const result = JSON.parse(
        execFileSync(cli, ["execpolicy", "check", "--rules", rules, "--", "fixture-reporter", action], { encoding: "utf8" }),
    );

    assert.equal(result.decision, expected);
    assert.equal(result.matchedRules.length, expected === undefined ? 0 : 1);
    console.log("PASS", action, expected ?? "no matching rule");
}
