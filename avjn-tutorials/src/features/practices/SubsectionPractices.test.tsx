import { loadedStore, renderApp } from "../../test/content";
import { SubsectionPractices } from "./SubsectionPractices";
import { screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("../../app/tutorials", async (original) => {
    const actual = await original<typeof import("../../app/tutorials")>();
    return { ...actual, tutorial: { ...actual.tutorial, id: "claude" } };
});

const practice = (id: string, refs: string[]) => ({
    id,
    title: `Title of ${id}`,
    explanation: "Say it plainly.",
    codeExamples: [],
    pitfalls: [],
    sources: [],
    refs,
});

const subjects = [{ page: "1.1.2", practices: [practice("practice-1", ["1.1.1.1.1"]), practice("practice-2", ["9.9.9.9.9"])] }];

describe("SubsectionPractices", () => {
    it("shows only the practices that name the subsection", async () => {
        vi.stubGlobal(
            "fetch",
            vi.fn(async () => new Response(JSON.stringify({ subjects }))),
        );
        renderApp(<SubsectionPractices id="1.1.1.1.1" />, loadedStore());
        expect(await screen.findByText("Best practice: Title of practice-1")).toBeInTheDocument();
        expect(screen.queryByText("Best practice: Title of practice-2")).not.toBeInTheDocument();
        vi.unstubAllGlobals();
    });
});
