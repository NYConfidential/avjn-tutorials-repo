import { renderApp, stubLayout } from "../../test/content";
import type { CodeExample } from "../../types/lesson";
import { CodeBody, CodePanel } from "./CodePanel";
import { act, fireEvent, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const bring = vi.hoisted(() => vi.fn(() => false));
vi.mock("./bringUp", () => ({ bringUp: bring }));

beforeEach(() => {
    stubLayout();
    bring.mockReset().mockReturnValue(false);
    vi.stubGlobal("requestAnimationFrame", (run: () => void) => (run(), 1));
    return () => vi.unstubAllGlobals();
});

const example: CodeExample = {
    title: "Push",
    language: "csharp",
    code: "var x = 1;",
    expectedOutput: "one\n\ntwo",
};

const open = () => screen.getByRole("button", { name: "Example 1" });

describe("CodePanel", () => {
    it("shows the title, the highlighted code and its numbered output", () => {
        const { container } = renderApp(<CodePanel example={example} label="Example 1" />);
        expect(screen.getByText("Push")).toBeInTheDocument();
        expect(container.querySelector("code.hljs")).toHaveTextContent("var x = 1;");
        expect(container.querySelectorAll(".output-line")).toHaveLength(3);
    });

    it("shows a language it can't highlight as written", () => {
        const { container } = renderApp(
            <CodeBody example={{ title: "", language: "nope", code: "<b>" }} width={80} guide={null} />,
        );

        expect(container.querySelector("code")).toHaveTextContent("<b>");
        expect(container.querySelector(".hljs")).toBeNull();
    });

    it("opens from its label when it has a Show choice, and saves the choice", () => {
        const { store, container } = renderApp(
            <CodePanel example={example} label="Example 1" showBox={{ id: "a", kind: "example" }} description="Read M1." />,
        );

        const shown = open().getAttribute("aria-expanded") === "true";

        if (shown) {
            fireEvent.click(screen.getByRole("button", { name: "Hide example" }));
        }
        expect(container.querySelector("pre")).toBeNull();

        fireEvent.click(open());
        expect(store.getState().progress.showChoices.a.show).toBe(true);
        expect(container.querySelector("pre")).not.toBeNull();
        expect(bring).toHaveBeenCalled();

        // A tap on an open box that had to move leaves it open; on one already at the top it closes.
        bring.mockReturnValueOnce(true);
        fireEvent.click(open());
        expect(open()).toHaveAttribute("aria-expanded", "true");
        fireEvent.click(open());
        expect(open()).toHaveAttribute("aria-expanded", "false");

        fireEvent.click(open());
        fireEvent.click(screen.getByRole("button", { name: "Hide example" }));
        expect(store.getState().progress.showChoices.a.show).toBe(false);
    });

    it("opens and closes from a header its parent controls", () => {
        const onToggle = vi.fn();

        const panel = (isOpen: boolean) => (
            <CodePanel
                example={example}
                label="List<T>.Node"
                intro={<p>About it</p>}
                collapse={{ open: isOpen, contentId: "c", onToggle }}
            />
        );

        const { rerender } = renderApp(panel(false));
        expect(screen.queryByText("About it")).not.toBeInTheDocument();
        fireEvent.click(screen.getByRole("button", { expanded: false }));
        expect(onToggle).toHaveBeenCalled();
        rerender(panel(true));
        expect(screen.getByText("About it")).toBeInTheDocument();
    });

    it("folds and opens a long comment from its first line", () => {
        const { container } = renderApp(<CodePanel example={example} label="Example 1" />);
        const pre = container.querySelector("pre")!;
        pre.insertAdjacentHTML("beforeend", '<button class="note-fold" aria-expanded="false">note</button>');
        const fold = pre.querySelector(".note-fold")!;
        fireEvent.click(fold);
        expect(fold).toHaveAttribute("aria-expanded", "true");
        fireEvent.click(fold);
        expect(fold).toHaveAttribute("aria-expanded", "false");
    });

    it("offers Discuss, and the whole screen", async () => {
        renderApp(
            <CodePanel
                example={example}
                label="Example 1"
                discuss={() => ({ url: "https://claude.ai", full: "", shortened: false, bare: false })}
            />,
        );
        expect(screen.getByRole("button", { name: "Discuss Example 1 with Claude" })).toBeInTheDocument();
        fireEvent.click(screen.getByRole("button", { name: "Show Example 1 full screen" }));
        expect(await screen.findByRole("dialog", undefined, { timeout: 5000 })).toBeInTheDocument();
        await act(async () => void fireEvent.click(screen.getByRole("button", { name: "Close full screen" })));
    });
});
