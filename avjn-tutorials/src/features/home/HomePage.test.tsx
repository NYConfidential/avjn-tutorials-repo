import { appStore, renderApp } from "../../test/content";
import { HomePage } from "./HomePage";
import type { ListSource } from "./useTutorialList";
import { fireEvent, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

const list = vi.hoisted(() => ({ source: "files", setUseApi: vi.fn() }));
vi.mock("./useTutorialList", () => ({
    useTutorialList: () => ({
        tutorials: [{ id: "csharp-v2", title: "C#", description: "The language." }],
        source: list.source,
        useApi: false,
        setUseApi: list.setUseApi,
    }),
}));
vi.mock("../settings/useApplyFontSettings", () => ({ useApplyFontSettings: () => {} }));
vi.mock("../warnings/Warnings", () => ({ Warnings: () => null, CardWarning: ({ id }: { id: string }) => <p>card {id}</p> }));

function show(source: ListSource) {
    list.source = source;
    renderApp(<HomePage />, appStore());
}

describe("HomePage", () => {
    it("links to each tutorial and switches where the list comes from", async () => {
        show("files");
        const header = screen.getByText("C#", { selector: "summary" });
        const panel = header.closest("details")!;
        expect(panel.open).toBe(false);
        panel.open = true;
        expect(screen.getByRole("link", { name: "Open C#" })).toHaveAttribute("href", "/?tutorial=csharp-v2");
        expect(await screen.findByText("card csharp-v2")).toBeInTheDocument();
        expect(screen.queryByRole("status")).not.toBeInTheDocument();
        fireEvent.click(screen.getByRole("button", { name: "API" }));
        expect(list.setUseApi).toHaveBeenCalledWith(true);
    });

    it.each([
        ["asking-api", "status", "Asking the API"],
        ["api-failed", "alert", "The API didn't answer"],
    ] as const)("says when the list is %s", (source, role, text) => {
        show(source);
        expect(screen.getByRole(role)).toHaveTextContent(text);
    });
});
