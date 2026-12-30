import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

function git(cwd, ...args) {
    return execFileSync("git", args, { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
}

export function inspectCheckout(cwd, expectedRevision) {
    const root = realpathSync(git(cwd, "rev-parse", "--show-toplevel"));
    const revision = git(root, "rev-parse", "--verify", "HEAD^{commit}");
    const branch = git(root, "rev-parse", "--abbrev-ref", "HEAD");
    const dirty = git(root, "status", "--porcelain=v1", "--untracked-files=normal") !== "";
    return { root, branch, revision, matchedRevision: revision === expectedRevision, dirty };
}

function selfTest() {
    const root = mkdtempSync(join(tmpdir(), "v3-provenance-"));
    try {
        git(root, "init", "-q", "-b", "inspection");
        writeFileSync(join(root, "ticket.txt"), "P17 sorting repeats a row after reload.\n");
        git(root, "add", "--", "ticket.txt");
        git(
            root,
            "-c",
            "user.name=Fixture User",
            "-c",
            "user.email=fixture@example.invalid",
            "commit",
            "-qm",
            "Add sample ticket",
        );
        const revision = git(root, "rev-parse", "HEAD");

        const clean = inspectCheckout(root, revision);
        assert.equal(clean.branch, "inspection");
        assert.equal(clean.matchedRevision, true);
        assert.equal(clean.dirty, false);
        console.log("PASS clean checkout and expected revision");

        assert.equal(inspectCheckout(root, "0".repeat(revision.length)).matchedRevision, false);
        console.log("PASS mismatched revision");

        writeFileSync(join(root, "unreviewed.txt"), "Do not stage me.\n");
        assert.equal(inspectCheckout(root, revision).dirty, true);
        console.log("PASS dirty checkout");
    } finally {
        rmSync(root, { recursive: true, force: true });
    }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
    try {
        const [mode, cwd, revision] = process.argv.slice(2);
        if (mode === "--self-test" && cwd === undefined) {
            selfTest();
        } else if (mode === "--inspect" && cwd && /^(?:[\da-f]{40}|[\da-f]{64})$/i.test(revision ?? "")) {
            const result = inspectCheckout(cwd, revision.toLowerCase());
            console.log(JSON.stringify(result, null, 2));
            if (!result.matchedRevision || result.dirty) process.exitCode = 2;
        } else {
            console.error("Usage: node review-provenance.mjs --self-test | --inspect <checkout> <expected-full-sha>");
            process.exitCode = 64;
        }
    } catch (error) {
        console.error("Checkout inspection failed:", error.message);
        process.exitCode = 1;
    }
}
