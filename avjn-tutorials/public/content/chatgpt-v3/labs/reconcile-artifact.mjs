import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

function indexRows(rows) {
    if (!Array.isArray(rows)) throw new Error("Expected an array of artifact rows.");
    const indexed = new Map();
    for (const { id, totalCents } of rows) {
        if (typeof id !== "string" || !id || !Number.isSafeInteger(totalCents) || totalCents < 0) {
            throw new Error("Each row requires an identifier and a non-negative integer number of cents.");
        }
        if (indexed.has(id)) throw new Error("Duplicate identifier: " + id);
        indexed.set(id, totalCents);
    }
    return indexed;
}

function reconcile(source, generated) {
    const expected = indexRows(source);
    const actual = indexRows(generated);
    const missing = [...expected.keys()].filter((id) => !actual.has(id));
    const extra = [...actual.keys()].filter((id) => !expected.has(id));

    const mismatch = [...expected]
        .filter(([id, cents]) => actual.has(id) && actual.get(id) !== cents)
        .map(([id, cents]) => ({ id, sourceCents: cents, artifactCents: actual.get(id) }));

    return { missing, extra, mismatch };
}

function selfTest() {
    const a = { id: "A", totalCents: 4600 };
    const b = { id: "B", totalCents: 800 };
    assert.deepEqual(reconcile([a, b], [b, a]), { missing: [], extra: [], mismatch: [] });
    assert.deepEqual(
        reconcile(
            [a, b],
            [
                { ...a, totalCents: 5400 },
                { ...b, id: "C", totalCents: 0 },
            ],
        ),
        {
            missing: ["B"],
            extra: ["C"],
            mismatch: [{ id: "A", sourceCents: 4600, artifactCents: 5400 }],
        },
    );
    assert.throws(() => reconcile([a], [a, a]), /Duplicate identifier/);
    console.log("PASS reordered rows, matching aggregate with wrong rows, and duplicate identifier rejection");
}

try {
    const [source, generated] = process.argv.slice(2);
    if (source === "--self-test" && generated === undefined) {
        selfTest();
    } else if (source && generated && process.argv.length === 4) {
        const result = reconcile(JSON.parse(readFileSync(source, "utf8")), JSON.parse(readFileSync(generated, "utf8")));
        console.log(JSON.stringify(result, null, 2));
        if (result.mismatch.length || result.extra.length || result.missing.length) process.exitCode = 2;
    } else {
        throw new Error("Use --self-test or provide source and generated JSON file paths.");
    }
} catch (error) {
    console.error(error.message);
    process.exitCode = 1;
}
