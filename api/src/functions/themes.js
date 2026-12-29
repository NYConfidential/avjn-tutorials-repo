import { app } from "@azure/functions";
import { isOwner, signedInUser } from "./usage.js";

// Saving themes, the applied look and swatch order. Only the owner, signed in with GitHub, gets through: the call is
// passed on to the .NET API with a secret that only the two servers know (see ../../README.md). Reading needs none of
// this: pages ask the .NET API for GET /api/themes themselves.

const API = "https://avjn-tutorials-api-fsa9c5ckbdgmeeez.centralus-01.azurewebsites.net";

/** The calls that are passed on, so that nothing else can be reached with the secret. */
const ALLOWED = [
  ["POST", /^themes$/],
  ["PUT", /^themes\/(\d{1,9}|current|order)$/],
  ["DELETE", /^themes\/\d{1,9}$/],
  ["PUT", /^color-groups\/order$/],
];

export async function themes(request) {
  const headers = { "Cache-Control": "no-store" };
  if (!isOwner(signedInUser(request))) return { status: 403, headers };

  const path = new URL(request.url).pathname.replace(/^\/api\//, "");
  const allowed = ALLOWED.some(([method, pattern]) => method === request.method && pattern.test(path));
  if (!allowed) return { status: 404, headers };

  // A form on another site can't send JSON with the owner's sign-in, so only JSON is taken.
  const hasBody = request.method !== "DELETE";
  if (hasBody && !request.headers.get("content-type")?.startsWith("application/json")) {
    return { status: 415, headers };
  }

  const secret = process.env.THEMES_WRITE_SECRET;
  if (!secret) return { status: 503, jsonBody: { missing: ["THEMES_WRITE_SECRET"] }, headers };

  try {
    const response = await fetch(`${process.env.THEMES_API_URL || API}/api/${path}`, {
      method: request.method,
      headers: {
        "X-AVJN-Write-Key": secret,
        ...(hasBody && { "Content-Type": "application/json" }),
      },
      body: hasBody ? await request.text() : undefined,
    });
    const body = await response.text();
    const type = response.headers.get("content-type");

    return {
      status: response.status,
      body: body || undefined,
      headers: type ? { ...headers, "Content-Type": type } : headers,
    };
  } catch (error) {
    return { status: 502, jsonBody: { error: error.message }, headers };
  }
}

app.http("themes", {
  methods: ["POST", "PUT", "DELETE"],
  authLevel: "anonymous",
  route: "themes/{*rest}",
  handler: themes,
});

app.http("color-groups", {
  methods: ["PUT"],
  authLevel: "anonymous",
  route: "color-groups/order",
  handler: themes,
});
