import { DiscussWithClaude } from "./DiscussWithClaude";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

afterEach(() => {
    localStorage.clear();
    vi.unstubAllGlobals();
    vi.useRealTimers();
});

const built = { url: "https://claude.ai/new?q=x", full: "The full prompt", shortened: false, bare: false };

function show(kind: "example" | "question" | "subsection" | "declaration" = "example", over: Partial<typeof built> = {}) {
    const build = vi.fn(() => ({ ...built, ...over }));
    render(<DiscussWithClaude build={build} kind={kind} subject="Example 2" />);
    return screen.getByRole("button", { name: "Discuss Example 2 with AI" });
}

const items = () => screen.getAllByRole("link");

/** Opens the menu, picks its first item and waits for what the page says. */
async function pick(button: HTMLElement) {
    fireEvent.click(button);
    await act(async () => void fireEvent.click(items()[0]));
    return screen.getByRole("status");
}

describe("DiscussWithClaude", () => {
    it("lists links that open in a new tab, with focus on the first, and moves with the arrows", () => {
        const button = show();
        fireEvent.click(button);
        const [first, second] = items();
        expect(first).toHaveAttribute("target", "_blank");
        expect(first).toHaveFocus();
        fireEvent.keyDown(first, { key: "ArrowDown" });
        expect(second).toHaveFocus();
        fireEvent.keyDown(second, { key: "ArrowUp" });
        fireEvent.keyDown(first, { key: "ArrowUp" });
        expect(items().at(-1)).toHaveFocus();
        fireEvent.keyDown(first, { key: "Escape" });
        expect(screen.queryByRole("link")).not.toBeInTheDocument();
        expect(button).toHaveFocus();
        fireEvent.keyDown(button, { key: "Escape" });
    });

    it("closes on a tap elsewhere, not on one inside", () => {
        fireEvent.click(show());
        fireEvent.pointerDown(items()[0]);
        expect(items()).not.toHaveLength(0);
        fireEvent.pointerDown(document.body);
        expect(screen.queryByRole("link")).not.toBeInTheDocument();
    });

    it.each([
        ["example", "with this example filled in"],
        ["subsection", "naming this subsection"],
        ["declaration", "naming this type"],
    ] as const)("explains once what a %s sends", async (kind, text) => {
        const button = show(kind);
        fireEvent.click(button);
        expect(screen.getByText(new RegExp(text))).toBeInTheDocument();
        await act(async () => void fireEvent.click(items()[0]));
        fireEvent.click(button);
        expect(screen.queryByText(new RegExp(text))).not.toBeInTheDocument();
    });

    it.each([
        ["example", false, false, "Copied full prompt."],
        ["example", false, true, "Copied the code."],
        ["question", false, true, "Copied the question."],
        ["subsection", false, true, "Copied the subsection's name."],
        ["declaration", false, true, "Copied the type's name."],
        ["example", true, false, "The code was shortened to fit the link: copied full prompt"],
        ["example", true, true, "copied all of it"],
        ["question", true, false, "The question was too long for the link"],
    ] as const)("copies the prompt for a %s (shortened %s, bare %s)", async (kind, shortened, bare, said) => {
        const writeText = vi.fn(() => Promise.resolve());
        vi.stubGlobal("navigator", { clipboard: { writeText } });
        const status = await pick(show(kind, { shortened, bare }));
        expect(writeText).toHaveBeenCalledWith("The full prompt");
        expect(status).toHaveTextContent(said);
    });

    it("only says the tab opened when the prompt could not be copied, then clears that", async () => {
        vi.useFakeTimers();
        vi.stubGlobal("navigator", { clipboard: { writeText: () => Promise.reject(new Error("no")) } });
        const status = await pick(show());
        expect(status.textContent).toBe("Opened Claude in a new tab.");
        act(() => void vi.advanceTimersByTime(6000));
        expect(status.textContent).toBe("");
    });

    it("works without a clipboard", async () => {
        vi.stubGlobal("navigator", {});
        expect((await pick(show())).textContent).toBe("Opened Claude in a new tab.");
    });

    it("moves a menu that would hang off the left edge back on screen", () => {
        vi.spyOn(Element.prototype, "getBoundingClientRect").mockReturnValue({ left: -12 } as DOMRect);
        fireEvent.click(show());
        expect(document.querySelector<HTMLElement>(".discuss-menu")!.style.right).toBe("-20px");
    });

    it("remembers the AI, and asks for a paste where the link can't carry the prompt", async () => {
        const writeText = vi.fn(() => Promise.resolve());
        vi.stubGlobal("navigator", { clipboard: { writeText } });
        const button = show();
        fireEvent.click(button);
        fireEvent.click(screen.getByRole("radio", { name: "Gemini" }));
        fireEvent.keyDown(screen.getByRole("radio", { name: "Gemini" }), { key: "ArrowDown" });
        expect(items()[0]).toHaveAttribute("href", "https://gemini.google.com/app");
        await act(async () => void fireEvent.click(items()[0]));
        expect(screen.getByRole("status")).toHaveTextContent("Copied full prompt: paste it there.");
        fireEvent.click(button);
        expect(screen.getByRole("radio", { name: "Gemini" })).toBeChecked();
    });
});
