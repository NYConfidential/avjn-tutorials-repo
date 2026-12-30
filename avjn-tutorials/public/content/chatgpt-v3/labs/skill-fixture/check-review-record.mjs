import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const supportedStatuses = new Set(["passed", "failed", "blocked"]);
function summarize(record) {
    if (!/^[a-f0-9]{40}$/i.test(record.candidate ?? "") || !Array.isArray(record.checks) || record.checks.length === 0) {
        throw new Error("Expected a full candidate SHA and at least one evidence record.");
    }

    const names = new Set();
    for (const check of record.checks) {
        if (
            typeof check.name !== "string" ||
            !check.name.trim() ||
            names.has(check.name) ||
            !supportedStatuses.has(check.status)
        ) {
            throw new Error("Each check needs a unique name and supported evidence status.");
        }
        names.add(check.name);
    }

    const open = record.checks.filter((check) => check.status !== "passed");
    return { candidate: record.candidate, readyForReview: open.length === 0, open };
}

try {
    const [input] = process.argv.slice(2);
    if (input === "--self-test") {
        const candidate = "a".repeat(40);
        const check = { name: "schema", status: "passed" };
        assert.equal(summarize({ candidate, checks: [check] }).readyForReview, true);
        assert.equal(summarize({ candidate, checks: [{ ...check, status: "blocked" }] }).readyForReview, false);
        assert.throws(() => summarize({ candidate, checks: [check, check] }), /unique name/);
        assert.throws(() => summarize({ candidate: "main", checks: [check] }), /full candidate SHA/);
        console.log("PASS complete, blocked, duplicate and invalid revision fixtures");
    } else if (input) {
        console.log(JSON.stringify(summarize(JSON.parse(readFileSync(input, "utf8"))), null, 2));
    } else {
        throw new Error("Provide an evidence JSON file or --self-test.");
    }
} catch (error) {
    console.error(error.message);
    process.exitCode = 1;
}
