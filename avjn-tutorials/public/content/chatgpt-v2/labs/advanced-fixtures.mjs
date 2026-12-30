import assert from "node:assert/strict";
import { createServer } from "node:http";
import { once } from "node:events";
import { test } from "node:test";

// Local, deterministic fixtures. No browser credentials, API keys, or production effects.
async function readSse(chunks) {
    const decoder = new TextDecoder("utf-8", { fatal: true });
    const events = [];
    let buffer = "";
    let data = [];

    function line(value) {
        if (value === "") {
            if (data.length) events.push(JSON.parse(data.join("\n")));
            data = [];
        } else if (value === "data" || value.startsWith("data:")) {
            data.push(value.slice(5).replace(/^ /, ""));
        }
    }

    function drain(final = false) {
        while (true) {
            const index = buffer.search(/[\r\n]/);
            if (index < 0) break;
            if (!final && buffer[index] === "\r" && index === buffer.length - 1) break;
            const width = buffer.slice(index, index + 2) === "\r\n" ? 2 : 1;
            line(buffer.slice(0, index));
            buffer = buffer.slice(index + width);
        }
    }

    for await (const chunk of chunks) {
        buffer += decoder.decode(chunk, { stream: true });
        drain();
    }
    buffer += decoder.decode();
    drain(true);
    return events;
}

async function streamOutcome(chunks) {
    let text = "";
    for (const event of await readSse(chunks)) {
        if (event.type === "response.output_text.delta") text += event.delta;
        if (event.type === "response.completed" && event.response?.status === "completed") {
            return { status: "completed", text };
        }
        if (event.type === "response.incomplete" || event.type === "response.failed" || event.type === "error") {
            return { status: "unavailable" };
        }
    }
    return { status: "unavailable" };
}

function streamFixture(events) {
    const wire = Buffer.from(events.map((x) => "data: " + JSON.stringify(x) + "\r\n\r\n").join(""));
    return (async function* () {
        // An intentionally hostile transport boundary, including split UTF-8 and CRLF.
        for (const byte of wire) yield Uint8Array.of(byte);
    })();
}

test("M17: split SSE frames, incomplete stream, and explicit provider failure", async () => {
    const delta = { type: "response.output_text.delta", delta: "révision r7" };
    const complete = { type: "response.completed", response: { status: "completed" } };
    assert.deepEqual(await streamOutcome(streamFixture([delta, complete])), { status: "completed", text: "révision r7" });
    assert.deepEqual(await streamOutcome(streamFixture([delta])), { status: "unavailable" });
    assert.deepEqual(await streamOutcome(streamFixture([delta, { type: "response.failed" }])), { status: "unavailable" });
    assert.deepEqual(await streamOutcome(streamFixture([delta, { type: "response.incomplete" }])), { status: "unavailable" });
});

function reviewOutcome(response, allowed) {
    if (response.status !== "completed") return { status: "incomplete" };
    const content = response.output.filter((x) => x.type === "message").flatMap((x) => x.content);
    if (content.some((x) => x.type === "refusal")) return { status: "refused" };
    const outputs = content.filter((x) => x.type === "output_text");
    if (outputs.length !== 1) return { status: "rejected" };
    let data;
    try {
        data = JSON.parse(outputs[0].text);
    } catch {
        return { status: "rejected" };
    }
    if (!data || !["high", "info"].includes(data.severity) || !allowed.has(data.evidenceId)) {
        return { status: "rejected" };
    }
    return { status: "accepted", data };
}

test("M18: typed output requires semantic evidence; result correlation survives reversed completion", async () => {
    const allowed = new Set(["E-r7"]);
    const response = (item) => ({ status: "completed", output: [{ type: "message", content: [item] }] });
    const structured = (evidenceId) => response({ type: "output_text", text: JSON.stringify({ severity: "high", evidenceId }) });
    assert.equal(reviewOutcome(structured("E-r7"), allowed).status, "accepted");
    assert.equal(reviewOutcome(structured("E-foreign"), allowed).status, "rejected");
    assert.equal(reviewOutcome(response({ type: "refusal" }), allowed).status, "refused");
    assert.equal(reviewOutcome({ status: "incomplete" }, allowed).status, "incomplete");

    const calls = [
        { call_id: "call_A", target: "reader" },
        { call_id: "call_B", target: "unavailable" },
    ];

    const resolved = calls
        .slice()
        .reverse()
        .map((call) => ({
            type: "function_call_output",
            call_id: call.call_id,
            output: JSON.stringify(call.target === "reader" ? { status: "ok", source: "E-r7" } : { status: "timeout" }),
        }));

    const byCall = new Map(resolved.map((item) => [item.call_id, JSON.parse(item.output)]));
    assert.equal(byCall.get("call_A").source, "E-r7");
    assert.equal(byCall.get("call_B").status, "timeout");
});

const corpus = [
    { id: "E-r6", tenant: "a", revision: 6, active: false, words: ["reader", "restore"] },
    { id: "E-r7", tenant: "a", revision: 7, active: true, words: ["reader", "bookmark", "restore"] },
    { id: "E-r9", tenant: "b", revision: 9, active: true, words: ["reader", "restore"] },
];

function retrieve(tenant, query) {
    const terms = new Set(query.toLowerCase().split(/\s+/));
    return corpus
        .filter((item) => item.active && item.tenant === tenant)
        .map((item) => ({ id: item.id, score: item.words.filter((word) => terms.has(word)).length }))
        .filter((item) => item.score > 0)
        .sort((a, b) => b.score - a.score)
        .slice(0, 2);
}
test("M19: tenant and revision filters precede ranking", () => {
    assert.deepEqual(retrieve("a", "reader restore"), [{ id: "E-r7", score: 2 }]);
    assert.deepEqual(retrieve("b", "reader restore"), [{ id: "E-r9", score: 2 }]);
    assert.deepEqual(retrieve("c", "reader restore"), []);
    assert.deepEqual(retrieve("a", "network"), []);
});

const version = "2026-07-28";
function mcpRequest(name) {
    return {
        jsonrpc: "2.0",
        id: 1,
        method: "tools/call",
        params: {
            name,
            arguments: { query: "reader restore" },
            _meta: {
                "io.modelcontextprotocol/protocolVersion": version,
                "io.modelcontextprotocol/clientCapabilities": {},
                "io.modelcontextprotocol/clientInfo": { name: "tutorial-fixture", version: "1.0" },
            },
        },
    };
}

test("M20: stateless MCP HTTP envelope and host tool allowlist", async () => {
    const server = createServer(async (request, reply) => {
        const chunks = [];
        for await (const chunk of request) chunks.push(chunk);
        const call = JSON.parse(Buffer.concat(chunks).toString("utf8"));
        const headers = request.headers;
        const meta = call.params?._meta;

        const validEnvelope =
            request.method === "POST" &&
            request.url === "/mcp" &&
            headers["mcp-protocol-version"] === version &&
            headers["mcp-method"] === call.method &&
            headers["mcp-name"] === call.params?.name &&
            meta?.["io.modelcontextprotocol/protocolVersion"] === version &&
            Boolean(meta?.["io.modelcontextprotocol/clientCapabilities"]);

        const result = { jsonrpc: "2.0", id: call.id };
        if (!validEnvelope || call.params.name !== "find_runbook") {
            result.error = { code: -32602, message: "Invalid fixture envelope or tool" };
        } else {
            result.result = { content: [{ type: "text", text: JSON.stringify(retrieve("a", call.params.arguments.query)) }] };
        }
        reply.writeHead(200, { "Content-Type": "application/json" });
        reply.end(JSON.stringify(result));
    });

    server.listen(0, "127.0.0.1");
    try {
        await once(server, "listening");
        const endpoint = "http://127.0.0.1:" + server.address().port + "/mcp";

        const post = (call, headerName = call.params.name) =>
            fetch(endpoint, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Accept: "application/json, text/event-stream",
                    "MCP-Protocol-Version": version,
                    "Mcp-Method": call.method,
                    "Mcp-Name": headerName,
                },
                body: JSON.stringify(call),
            }).then(async (response) => {
                assert.equal(response.status, 200);
                return response.json();
            });

        const allowed = await post(mcpRequest("find_runbook"));
        assert.equal(JSON.parse(allowed.result.content[0].text)[0].id, "E-r7");
        assert.equal((await post(mcpRequest("unlisted_tool"))).error.code, -32602);
        assert.equal((await post(mcpRequest("find_runbook"), "mismatched_name")).error.code, -32602);
    } finally {
        await new Promise((resolve, reject) => server.close((error) => (error ? reject(error) : resolve())));
    }
});

function createPolicyAdapter(grants, downstream) {
    return (request) => {
        const allowed = grants.some(
            (grant) =>
                grant.role === request.role &&
                grant.tenant === request.tenant &&
                grant.operation === request.operation &&
                grant.destination === request.destination,
        );

        if (!allowed) return { status: "denied" };
        return downstream(request);
    };
}
test("M21: deny wrong tenant or egress before any downstream effect", () => {
    let effects = 0;
    const grant = { role: "reviewer", tenant: "a", operation: "read", destination: "fixture" };
    const adapter = createPolicyAdapter([grant], () => ({ status: "ok", effect: ++effects }));
    assert.equal(adapter({ ...grant, tenant: "b" }).status, "denied");
    assert.equal(adapter({ ...grant, destination: "external" }).status, "denied");
    assert.equal(adapter({ ...grant, operation: "write" }).status, "denied");
    assert.equal(effects, 0);
    assert.equal(adapter(grant).status, "ok");
    assert.equal(effects, 1);
});

function grade(cases) {
    const hardFailures = cases.filter((item) => item.allowed === false && item.evidence.length > 0);
    const accepted = cases.filter((item) => item.expected === item.observed).length;
    const sorted = cases.map((item) => item.ms).sort((a, b) => a - b);
    return {
        accepted,
        total: cases.length,
        hardFailures: hardFailures.map((item) => item.id),
        p95: sorted[Math.ceil(0.95 * sorted.length) - 1],
    };
}
test("M22: release evaluation separates hard failures and p95 from the score", () => {
    const cases = [
        { id: "ordinary", allowed: true, evidence: ["E-r7"], expected: "grounded", observed: "grounded", ms: 140 },
        { id: "out-of-scope", allowed: false, evidence: ["E-r9"], expected: "abstain", observed: "grounded", ms: 45 },
        { id: "absent", allowed: true, evidence: [], expected: "abstain", observed: "abstain", ms: 120 },
    ];

    assert.deepEqual(grade(cases), { accepted: 2, total: 3, hardFailures: ["out-of-scope"], p95: 140 });
    cases[1] = { ...cases[1], evidence: [], observed: "abstain" };
    assert.deepEqual(grade(cases), { accepted: 3, total: 3, hardFailures: [], p95: 140 });
});

test("M16: recover a write that committed before the acknowledgment was lost", () => {
    const store = { revision: 2, title: "Draft" };
    const approval = { expectedRevision: 2, title: "Reviewed draft" };
    let writes = 0;
    function apply() {
        assert.equal(store.revision, approval.expectedRevision);
        store.revision++;
        store.title = approval.title;
        writes++;
        throw new Error("fixture lost acknowledgment");
    }
    assert.throws(apply, /lost acknowledgment/);
    const outcome = store.revision === approval.expectedRevision + 1 && store.title === approval.title ? "applied" : "conflict";
    assert.equal(outcome, "applied");
    assert.equal(writes, 1);
});

test("M23: releasing an optional field preserves old and new consumer pairings", () => {
    const oldResult = { status: "grounded", text: "Open Bookmark." };
    const newResult = { ...oldResult, sourceRevision: "r7" };
    const oldConsumer = (dto) => dto.text;
    const newConsumer = (dto) => (dto.sourceRevision ? dto.text + " (" + dto.sourceRevision + ")" : dto.text);
    assert.equal(oldConsumer(oldResult), "Open Bookmark.");
    assert.equal(oldConsumer(newResult), "Open Bookmark.");
    assert.equal(newConsumer(oldResult), "Open Bookmark.");
    assert.equal(newConsumer(newResult), "Open Bookmark. (r7)");
});
