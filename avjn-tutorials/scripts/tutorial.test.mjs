import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";

import { countWords, readMetrics } from "./tutorial-metrics.mjs";
import { compareSnapshots, saveSnapshot } from "./tutorial-snapshots.mjs";

test("T01 tokenization retains prose labels and excludes URLs, fenced code and identifiers with underscores", () => {
    assert.equal(countWords("L’été and 2-way, `name`. foo_bar [two labels](https://x.test) https://x.test/c"), 6);
    assert.equal(countWords("First\n~~~js\nextra words\n~~~\nLast"), 2);
});

test("published React baseline, module scoping and exercise conventions", () => {
    const react = readMetrics("react", []);
    assert.equal(react.scopeTotals.counts.instructionalWords, 247616);
    assert.deepEqual(react.scopeTotals.buckets.react, { proseWords: 171561, instructionalWords: 188423 });

    const typescript = readMetrics("typescript", []);
    assert.equal(typescript.scopeTotals.measuredWords, typescript.scopeTotals.counts.proseWords);

    const first = readMetrics("typescript", ["17"]);
    assert.equal(first.modules[0].position, 1);
    assert.equal(first.tutorialTotals, undefined);

    const reactV2 = readMetrics("react-v2", ["2", "1"]);
    assert.deepEqual(reactV2.selected, ["1", "2"]);
    assert.ok(reactV2.modules.every(({ counts }) => counts.solutions > 0));
    assert.ok(reactV2.modules[0].measuredWords < reactV2.modules[0].counts.instructionalWords);
    assert.equal(
        reactV2.scopeTotals.measuredWords,
        reactV2.modules.reduce((sum, module) => sum + module.measuredWords, 0),
    );
    assert.throws(() => readMetrics("typescript", ["1"]), /Unknown stable module ID/);
});

test("explicit snapshots are immutable and comparison detects removed IDs and mismatched scopes", (t) => {
    const dir = mkdtempSync(path.join(os.tmpdir(), "tutorial-test-"));
    t.after(() => rmSync(dir, { recursive: true, force: true }));
    const before = path.join(dir, "before.json");
    const after = path.join(dir, "after.json");
    const metrics = readMetrics("csharp-v2", ["1"], { includeWhole: true });
    saveSnapshot(before, metrics, "baseline");
    saveSnapshot(
        after,
        { ...metrics, modules: metrics.modules.map((module) => ({ ...module, ids: module.ids.slice(1) })) },
        "candidate",
    );
    assert.throws(() => saveSnapshot(before, metrics, "candidate"), { code: "EEXIST" });

    const comparison = compareSnapshots(before, after);
    assert.equal(comparison.stableIdsPreserved, false);
    assert.deepEqual(comparison.modules[0].removedIds, [metrics.modules[0].ids[0]]);
    assert.equal(comparison.wholeTutorial.measuredWords.change, 0);

    const snapshot = JSON.parse(readFileSync(after, "utf8"));
    writeFileSync(after, JSON.stringify({ ...snapshot, selected: ["2"] }));
    assert.throws(() => compareSnapshots(before, after), /same tutorial, stable module scope and word profile/);
});

test("scoped validation reuses the content and reference validators and exports JSON", () => {
    const script = path.join(import.meta.dirname, "tutorial.mjs");

    const result = spawnSync(process.execPath, [script, "validate", "--tutorial", "typescript", "--module", "17", "--json"], {
        encoding: "utf8",
    });

    assert.equal(result.status, 0, result.stderr || result.stdout);
    const { content, references, modules } = JSON.parse(result.stdout);
    assert.deepEqual(modules, ["17"]);
    assert.equal(content.passed, true);
    assert.equal(references.passed, true);
});
