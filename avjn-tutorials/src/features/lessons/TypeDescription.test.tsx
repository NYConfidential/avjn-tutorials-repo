import { TypeDescription } from "./TypeDescription";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

const load = vi.hoisted(() => vi.fn());
vi.mock("./typeDescriptions", () => ({ fetchDescriptions: load }));
vi.mock("../content/typeDefinitions", () => ({ definitionKey: (d: { type: string }) => d.type }));

const declaration = { type: "List<T>", language: "csharp", code: "class List<T>" };

function show(open = true, shown = true) {
    const onToggle = vi.fn();
    render(<TypeDescription declaration={declaration} id="about" open={open} shown={shown} onToggle={onToggle} />);
    return onToggle;
}

describe("TypeDescription", () => {
    it("reads its file on first showing and sets code apart", async () => {
        load.mockResolvedValue({ "List<T>": "Holds `items` in order." });
        show();
        expect(screen.getByRole("status")).toHaveTextContent("Loading…");
        expect((await screen.findByText("items")).tagName).toBe("CODE");
    });

    it("says when a type has no description", async () => {
        load.mockResolvedValue({});
        show();
        expect(await screen.findByText("No description yet.")).toBeInTheDocument();
    });

    it("waits to be seen before loading", () => {
        load.mockClear();
        show(true, false);
        show(false, true);
        expect(load).not.toHaveBeenCalled();
    });

    it("says a failed load can be retried by opening it again", async () => {
        load.mockImplementationOnce(async () => {
            throw new Error("offline");
        });
        load.mockResolvedValue({ "List<T>": "Back." });
        const onToggle = show();
        expect(await screen.findByRole("alert")).toBeInTheDocument();
        fireEvent.click(screen.getByRole("button", { name: "Description" }));
        expect(onToggle).toHaveBeenCalled();
        expect(await screen.findByText("Back.")).toBeInTheDocument();
    });
});
