import { Warnings } from "./Warnings";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, test, vi } from "vitest";

/** The API's list, with the fingerprints given; vitest.config.ts sets the files' own to a, b and c. */
function apiAnswers(hashes: Record<string, string | null | undefined>) {
    const list = Object.entries(hashes).map(([id, contentHash]) => ({ id, title: id, description: "", contentHash }));
    return vi.spyOn(globalThis, "fetch").mockImplementation(async () => new Response(JSON.stringify(list)));
}

const sign = () => screen.queryByRole("button", { name: "Warnings (1)" });

describe("Warnings", () => {
    beforeEach(() => localStorage.clear());

    test("names the tutorials the database is behind on", async () => {
        HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) {
            this.open = true;
        };
        // jsdom has no scrolling, which the window uses as it opens.
        Element.prototype.scrollTo ??= () => {};
        apiAnswers({ csharp: "a", claude: "old", react: null });
        render(<Warnings />);
        await userEvent.click(await screen.findByRole("button", { name: "Warnings (1)" }));
        const headings = screen.getAllByRole("heading", { level: 4 }).map((heading) => heading.textContent);
        expect(headings).toEqual(["Claude Tutorial", "React TypeScript Tutorial"]);
    });

    test.each([
        ["the database matches", { csharp: "a", claude: "b", react: "c" }],
        ["the API sends no fingerprints", { csharp: undefined, claude: undefined, react: undefined }],
    ])("shows nothing when %s, and doesn't ask again the same day", async (_, hashes) => {
        const fetch = apiAnswers(hashes);
        const first = render(<Warnings />);
        await waitFor(() => expect(localStorage.length).toBe(1));
        expect(sign()).toBeNull();
        first.unmount();
        render(<Warnings />);
        expect(fetch).toHaveBeenCalledTimes(1);
    });

    test("asks again while the warning is up, and drops it once the database matches", async () => {
        apiAnswers({ csharp: "old", claude: "b", react: "c" });
        const first = render(<Warnings />);
        await screen.findByRole("button", { name: "Warnings (1)" });
        first.unmount();
        apiAnswers({ csharp: "a", claude: "b", react: "c" });
        render(<Warnings />);
        await waitFor(() => expect(sign()).toBeNull());
    });
});
