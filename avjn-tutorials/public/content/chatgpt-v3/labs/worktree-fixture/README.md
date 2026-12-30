# Lab · Verify linked Git worktree isolation

Use Node.js 22 or newer and Git 2.28 or newer. Run from this directory:

```sh
node verify-isolation.mjs
```

The program uses a disposable temporary repository. It creates baseline and review commits using fixed fixture identities, attempts a competing checkout of the already occupied review branch, verifies working files, and removes the clean review worktree. It leaves your current checkout and external repositories outside its operations.

Expected output:

```text
PASS pinned checkout and exclusive branch ownership
PASS independent working files and status
PASS shared branch ref and unchanged primary HEAD
PASS clean worktree removal preserves candidate ref
```

The deliberate duplicate branch attempt must throw a Git error. The review file changes while the primary file stays identical, then the shared review ref advances while primary HEAD stays at the base. Clean linked-worktree removal retains a candidate ref. At the end the script cleans up only its newly created temporary fixture. No network is required.
