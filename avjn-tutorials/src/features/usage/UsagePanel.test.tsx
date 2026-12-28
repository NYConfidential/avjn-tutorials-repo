import { UsagePanel } from "./UsagePanel";
import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("./owner", () => ({ SIGN_IN_URL: "/in", SIGN_OUT_URL: "/out", signedInName: () => Promise.resolve("someone") }));

afterEach(() => vi.unstubAllGlobals());

function answer(body: unknown, status = 200) {
    const fetch = vi.fn(async () => new Response(JSON.stringify(body), { status }));
    vi.stubGlobal("fetch", fetch);
    render(<UsagePanel />);
    return fetch;
}

const usage = {
    fetchedAt: "2026-12-28T10:00:00Z",
    resourceGroup: "rg",
    cost: { total: 1.5, currency: "USD", services: [{ name: "Storage", cost: 1.5 }] },
    site: { bytesSent: 2_500_000, requests: 1200, apiCalls: 3 },
    pubsub: { outboundBytes: 12, messagesToday: 40, peakConnections: 2 },
};

describe("UsagePanel", () => {
    it("shows the month's cost and use against the free limits, and reads them again", async () => {
        const fetch = answer(usage);
        expect(screen.getByRole("status")).toHaveTextContent("Loading…");
        expect(await screen.findByText("2.5 MB of 100 GB")).toBeInTheDocument();
        expect(screen.getByText("12 B")).toBeInTheDocument();
        expect(screen.getByText("40 of 20,000")).toBeInTheDocument();
        expect(screen.getAllByText("$1.50")).toHaveLength(2);
        expect(screen.getByRole("meter", { name: "Data sent out" })).toHaveAttribute("value", "2500000");
        fireEvent.click(screen.getByRole("button", { name: "Refresh" }));
        await screen.findByText("2.5 MB of 100 GB");
        expect(fetch).toHaveBeenCalledTimes(2);
    });

    it("says which part Azure wouldn't give", async () => {
        answer({ ...usage, cost: { error: "no cost" }, site: { error: "no site" }, pubsub: { error: "no pubsub" } });
        expect(await screen.findByText("Azure didn't give this: no cost")).toBeInTheDocument();
        expect(screen.getByText("Azure didn't give this: no site")).toBeInTheDocument();
        expect(screen.getByText("Azure didn't give this: no pubsub")).toBeInTheDocument();
    });

    it("asks a visitor to sign in", async () => {
        answer({}, 401);
        expect(await screen.findByRole("link", { name: "Sign in with GitHub" })).toHaveAttribute("href", "/in");
    });

    it("turns another account away", async () => {
        answer({}, 403);
        expect(await screen.findByText("someone can't see the usage of this site.")).toBeInTheDocument();
    });

    it("lists the settings still missing", async () => {
        answer({ missing: ["AZURE_ID"] });
        expect(await screen.findByText("AZURE_ID")).toBeInTheDocument();
    });

    it.each([
        [{ error: "Broken." }, "Broken."],
        [null, "only runs on the deployed site"],
    ])("says why the numbers could not be read", async (body, reason) => {
        answer(body, 500);
        expect(await screen.findByRole("alert")).toHaveTextContent(reason);
    });

    it("says the reader may be offline", async () => {
        vi.stubGlobal("fetch", () => Promise.reject(new Error("offline")));
        render(<UsagePanel />);
        expect(await screen.findByRole("alert")).toHaveTextContent("You may be offline.");
    });
});
