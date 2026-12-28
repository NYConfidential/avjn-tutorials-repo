import { app } from "@azure/functions";
import { isOwner, signedInUser } from "./usage.js";

// The warning window's "Sync now" button. It starts the workflow that brings the database up to date with the JSON
// files (.github/workflows/sync.yml) and says how that run is going. Only the owner, signed in with GitHub, is
// answered, and the GitHub token never leaves the server (see ../../README.md).

const WORKFLOW =
  "https://api.github.com/repos/NYConfidential/avjn-tutorials-repo/actions";

async function github(path, token, init) {
  const response = await fetch(`${WORKFLOW}/${path}`, {
    ...init,
    headers: {
      Accept: "application/vnd.github+json",
      Authorization: `Bearer ${token}`,
      "User-Agent": "tutorials-api",
      "X-GitHub-Api-Version": "2022-11-28",
    },
  });
  const body = await response.json().catch(() => ({}));
  if (response.ok) return body;
  throw new Error(
    `GitHub answered ${response.status}: ${body.message ?? response.statusText}`,
  );
}

export async function sync(request) {
  const headers = { "Cache-Control": "no-store" };
  if (!isOwner(signedInUser(request))) return { status: 403, headers };

  const token = process.env.GITHUB_SYNC_TOKEN;
  if (!token) return { jsonBody: { missing: ["GITHUB_SYNC_TOKEN"] }, headers };

  try {
    if (request.method === "POST") {
      const started = await github("workflows/sync.yml/dispatches", token, {
        method: "POST",
        body: JSON.stringify({ ref: "dev", return_run_details: true }),
      });
      return {
        jsonBody: { run: started.workflow_run_id, url: started.html_url },
        headers,
      };
    }

    const run = request.query.get("run") ?? "";
    if (!/^\d+$/.test(run)) return { status: 400, headers };

    const { status, conclusion, html_url } = await github(`runs/${run}`, token);
    return { jsonBody: { status, conclusion, url: html_url }, headers };
  } catch (error) {
    return { status: 502, jsonBody: { error: error.message }, headers };
  }
}

app.http("sync", {
  methods: ["GET", "POST"],
  authLevel: "anonymous",
  handler: sync,
});
