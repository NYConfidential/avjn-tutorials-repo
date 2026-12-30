import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

function git(cwd, ...args) {
    return execFileSync("git", args, { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
}

const root = mkdtempSync(join(tmpdir(), "v3-worktree-"));
const primary = join(root, "primary");
const review = join(root, "review");
const contender = join(root, "contender");

try {
    git(root, "init", "-q", "-b", "main", primary);
    writeFileSync(join(primary, "fixture.txt"), "baseline\n");
    git(primary, "add", "--", "fixture.txt");
    git(primary, "-c", "user.name=Fixture User", "-c", "user.email=fixture@example.invalid", "commit", "-qm", "Add baseline");

    const base = git(primary, "rev-parse", "--verify", "HEAD");
    git(primary, "worktree", "add", "-q", "-b", "review/fixture", review, base);
    assert.equal(git(review, "rev-parse", "--verify", "HEAD"), base);
    assert.throws(() => git(primary, "worktree", "add", "-q", contender, "review/fixture"));
    console.log("PASS pinned checkout and exclusive branch ownership");

    writeFileSync(join(review, "fixture.txt"), "candidate\n");
    assert.equal(readFileSync(join(primary, "fixture.txt"), "utf8"), "baseline\n");
    assert.equal(git(primary, "status", "--porcelain=v1"), "");
    assert.match(git(review, "status", "--porcelain=v1"), /fixture\.txt/);
    console.log("PASS independent working files and status");

    git(review, "add", "--", "fixture.txt");
    git(review, "-c", "user.name=Fixture User", "-c", "user.email=fixture@example.invalid", "commit", "-qm", "Write candidate");
    const candidate = git(review, "rev-parse", "--verify", "HEAD");
    assert.notEqual(candidate, base);
    assert.equal(git(primary, "rev-parse", "--verify", "refs/heads/review/fixture"), candidate);
    assert.equal(git(primary, "rev-parse", "--verify", "HEAD"), base);
    console.log("PASS shared branch ref and unchanged primary HEAD");

    git(primary, "worktree", "remove", review);
    assert.equal(git(primary, "rev-parse", "--verify", "refs/heads/review/fixture"), candidate);
    console.log("PASS clean worktree removal preserves candidate ref");
} finally {
    rmSync(root, { recursive: true, force: true });
}
