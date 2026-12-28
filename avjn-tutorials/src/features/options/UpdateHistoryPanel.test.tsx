import { UpdateHistoryPanel } from "./UpdateHistoryPanel";
import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

const newer = vi.hoisted(() => ({ value: false }));
vi.mock("../../app/updateCheck", () => ({ newerVersionDeployed: () => Promise.resolve(newer.value) }));

afterEach(() => vi.unstubAllGlobals());

function answer(body: string, status = 200) {
    vi.stubGlobal("fetch", () => Promise.resolve(new Response(body, { status })));
    render(<UpdateHistoryPanel />);
}

const entry = { version: "abc", date: "2026-12-24T10:00:00Z", title: "Better search", tutorials: ["csharp", "go"] };

describe("UpdateHistoryPanel", () => {
    it("lists what each deploy changed, under the version the page is on", async () => {
        newer.value = true;
        answer(
            JSON.stringify({
                entries: [
                    { ...entry, detail: "More on it." },
                    { ...entry, version: "def" },
                ],
            }),
        );
        expect(screen.getByText("Loading…")).toBeInTheDocument();
        expect(await screen.findByText("More on it.")).toBeInTheDocument();
        expect(screen.getAllByRole("listitem")).toHaveLength(2);
        expect(screen.getAllByText(/C#, go/)).toHaveLength(2);
        expect(screen.getByRole("status")).toHaveTextContent("You are on version test (update pending)");
    });

    it("says when there is nothing to show", async () => {
        newer.value = false;
        answer(JSON.stringify({ entries: [] }));
        expect(await screen.findByText("No updates to show.")).toBeInTheDocument();
    });

    it("says when the list couldn't be loaded", async () => {
        answer("", 404);
        expect(await screen.findByText("The update history couldn't be loaded.")).toBeInTheDocument();
    });
});
