import { execFileSync } from "node:child_process";
import { linkSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";

import scopeTools from "./tutorial-scope.cjs";

const { readJson } = scopeTools;
const version = 1;

export function saveSnapshot(file, metrics, revision) {
    let head = revision ?? null;
    if (!head) {
        try {
            head = execFileSync("git", ["rev-parse", "HEAD"], {
                cwd: import.meta.dirname,
                encoding: "utf8",
                stdio: ["ignore", "pipe", "ignore"],
            }).trim();
        } catch {
            // An exported checkout can still capture metrics and stable IDs.
        }
    }

    const snapshot = { version, revision: head, ...metrics };
    const temp = mkdtempSync(path.join(path.dirname(path.resolve(file)), ".tutorial-snapshot-"));
    const source = path.join(temp, "snapshot.json");

    try {
        writeFileSync(source, `${JSON.stringify(snapshot, null, 4)}\n`);
        linkSync(source, file);
    } finally {
        rmSync(temp, { recursive: true, force: true });
    }

    return snapshot;
}

function delta(before, after) {
    return { before, after, change: after - before };
}

function compareTotals(before, after) {
    return {
        measuredWords: delta(before.measuredWords, after.measuredWords),
        counts: Object.fromEntries(Object.keys(after.counts).map((key) => [key, delta(before.counts[key], after.counts[key])])),
    };
}

export function compareSnapshots(beforeFile, afterFile) {
    const before = readJson(beforeFile);
    const after = readJson(afterFile);

    if (before.version !== version || after.version !== version) throw new Error("Unsupported snapshot format.");
    if (
        before.tutorial !== after.tutorial ||
        before.measurement !== after.measurement ||
        JSON.stringify([...before.selected].sort()) !== JSON.stringify([...after.selected].sort())
    ) {
        throw new Error("Snapshots must use the same tutorial, stable module scope and word profile.");
    }

    const oldModules = new Map(before.modules.map((module) => [module.id, module]));
    const newModules = new Map(after.modules.map((module) => [module.id, module]));

    const modules = [...new Set([...oldModules.keys(), ...newModules.keys()])].map((id) => {
        const oldModule = oldModules.get(id);
        const newModule = newModules.get(id);
        const oldIds = new Set(oldModule?.ids);
        const newIds = new Set(newModule?.ids);

        return {
            id,
            title: newModule?.title ?? oldModule.title,
            contentBefore: oldModule?.contentStatus ?? "absent",
            contentAfter: newModule?.contentStatus ?? "absent",
            words: delta(oldModule?.measuredWords ?? 0, newModule?.measuredWords ?? 0),
            findings: newModule?.findings ?? {},
            addedIds: [...newIds].filter((stableId) => !oldIds.has(stableId)),
            removedIds: [...oldIds].filter((stableId) => !newIds.has(stableId)),
        };
    });

    return {
        tutorial: after.tutorial,
        title: after.title,
        wordProfile: after.wordProfile,
        wordMeasure: after.wordMeasure,
        revisions: { before: before.revision, after: after.revision },
        selected: after.selected,
        scope: compareTotals(before.scopeTotals, after.scopeTotals),
        wholeTutorial: compareTotals(before.tutorialTotals, after.tutorialTotals),
        progress: after.progress,
        checkpoints: after.checkpoints,
        stableIdsPreserved: modules.every(({ removedIds }) => !removedIds.length),
        modules,
    };
}
