import { SyncButton } from "./SyncButton";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, test, vi } from "vitest";

function answers(...bodies: [unknown, number?][]) {
    const spy = vi.spyOn(globalThis, "fetch");
    for (const [body, status] of bodies) {
        spy.mockImplementationOnce(async () => new Response(JSON.stringify(body), { status: status ?? 200 }));
    }
    return spy;
}

const press = () => userEvent.click(screen.getByRole("button", { name: "Sync now" }));

describe("SyncButton", () => {
    test("asks a visitor to sign in", async () => {
        answers([{}, 401]);
        render(<SyncButton behind />);
        await press();
        expect(await screen.findByRole("link", { name: "Sign in with GitHub" })).toBeInTheDocument();
    });

    test("says the token is missing", async () => {
        answers([{ missing: ["GITHUB_SYNC_TOKEN"] }]);
        render(<SyncButton behind />);
        await press();
        expect(await screen.findByText(/Not set up yet/)).toBeInTheDocument();
    });

    test("starts a run and links to one that failed", async () => {
        const spy = answers([{ run: 7, url: "https://example.test/7" }], [{ status: "completed", conclusion: "failure" }]);
        render(<SyncButton behind />);
        await press();
        expect(await screen.findByRole("link", { name: "See the run" })).toHaveAttribute("href", "https://example.test/7");
        expect(spy.mock.calls.map(([url]) => url)).toEqual(["/api/sync", "/api/sync?run=7"]);
    });

    test("says when the database matches again", async () => {
        answers([{ run: 8, url: "u" }], [{ status: "completed", conclusion: "success" }], [[]]);
        const view = render(<SyncButton behind />);
        await press();
        expect(await screen.findByText(/Synced, but/)).toBeInTheDocument();
        view.rerender(<SyncButton behind={false} />);
        expect(screen.getByText("Synced. The database matches the files.")).toBeInTheDocument();
        expect(screen.queryByRole("button")).toBeNull();
    });
});
