import { ColorGroup } from "./ColorGroup";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

beforeEach(() => {
    vi.stubGlobal("requestAnimationFrame", (run: () => void) => (run(), 1));
    return () => vi.unstubAllGlobals();
});

/** A box in a window 500 px tall, whose title stands this far down. */
function show(titleTop: number, startOpen = false) {
    const scrollBy = vi.fn();
    Element.prototype.scrollBy = scrollBy;
    vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) {
        const top = this.classList.contains("dialog-body") ? 0 : titleTop;
        return { top, bottom: top + 20 } as DOMRect;
    });
    vi.spyOn(Element.prototype, "clientHeight", "get").mockReturnValue(500);
    render(
        <div className="dialog-body">
            <ColorGroup name="Blues" startOpen={startOpen} fresh>
                <p>Swatches</p>
            </ColorGroup>
        </div>,
    );
    return { scrollBy, title: screen.getByText("Blues") };
}

describe("ColorGroup", () => {
    it.each([
        [400, 1],
        [100, 0],
    ])("moves a title opened at %i px up only when it stands low", (top, moves) => {
        const { scrollBy, title } = show(top);
        fireEvent.click(title);
        expect(scrollBy).toHaveBeenCalledTimes(moves);
    });

    it.each([
        [-50, 1],
        [50, 0],
    ])("goes back to where a box begins on closing it from %i px", (top, moves) => {
        const { scrollBy, title } = show(top, true);
        fireEvent.click(title);
        expect(scrollBy).toHaveBeenCalledTimes(moves);
    });

    it("makes its content only while open, when asked to start afresh", () => {
        const { title } = show(100);
        expect(screen.queryByText("Swatches")).not.toBeInTheDocument();
        const details = title.closest("details")!;
        act(() => {
            details.open = true;
            fireEvent(details, new Event("toggle"));
        });
        expect(screen.getByText("Swatches")).toBeInTheDocument();
    });
});
