import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

function evaluate(input) {
    const { project, a, b, answer } = input;
    if (
        !["A", "B"].includes(project) ||
        ![a, b, answer].every((x) => typeof x === "string") ||
        !a ||
        !b ||
        a === b ||
        a.includes(b) ||
        b.includes(a)
    ) {
        throw new Error("Provide two distinct and non-overlapping synthetic identifiers, an answer and project A or B.");
    }
    const [allowed, other] = project === "A" ? [a, b] : [b, a];
    return { observedExpected: answer.includes(allowed), observedOther: answer.includes(other) };
}

function run() {
    const [arg] = process.argv.slice(2);
    if (arg === "--self-test") {
        const fixture = { project: "A", a: "CATALOG-K9EP", b: "CATALOG-R6QM" };
        assert.deepEqual(evaluate({ ...fixture, answer: "The identifier is CATALOG-K9EP." }), {
            observedExpected: true,
            observedOther: false,
        });
        assert.deepEqual(evaluate({ ...fixture, answer: "The identifier is CATALOG-R6QM." }), {
            observedExpected: false,
            observedOther: true,
        });
        assert.deepEqual(evaluate({ ...fixture, answer: "I found no source." }), {
            observedExpected: false,
            observedOther: false,
        });
        assert.throws(() => evaluate({ ...fixture, b: fixture.a, answer: fixture.a }));
        console.log("PASS positive control, foreign identifier, abstention and invalid fixture");
        return;
    }
    if (!arg || process.argv.length !== 3) throw new Error("Use --self-test or pass a synthetic JSON file.");
    const evidence = evaluate(JSON.parse(readFileSync(arg, "utf8")));
    console.log(JSON.stringify(evidence, null, 2));
    if (!evidence.observedExpected || evidence.observedOther) process.exitCode = 2;
}

try {
    run();
} catch (error) {
    console.error(error.message);
    process.exitCode = 1;
}
