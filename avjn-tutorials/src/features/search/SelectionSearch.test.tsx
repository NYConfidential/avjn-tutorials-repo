import { OUTLINE, renderWithOutline } from "../../test/render";
import { SelectionSearch } from "./SelectionSearch";
import { act, fireEvent, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

let rect = { top: 200, bottom: 220, left: 100, width: 40 };
let touch = false;

beforeEach(() => {
    vi.useFakeTimers();
    rect = { top: 200, bottom: 220, left: 100, width: 40 };
    touch = false;
    Range.prototype.getBoundingClientRect = () => rect as DOMRect;
    vi.spyOn(window, "matchMedia").mockImplementation((query) => ({ matches: touch, media: query }) as MediaQueryList);
});

afterEach(() => vi.useRealTimers());

/** Selects the whole of an element and lets the selection settle. */
function select(text: string) {
    const selection = window.getSelection()!;
    selection.removeAllRanges();
    const range = document.createRange();
    range.selectNodeContents(screen.getByText(text));
    selection.addRange(range);
    act(() => {
        fireEvent(document, new Event("selectionchange"));
        vi.advanceTimersByTime(250);
    });
}

function show() {
    const onSearch = vi.fn();
    renderWithOutline(
        <>
            <main className="app-main">
                <p>a value type</p>
                <p>x</p>
                <p>{"y".repeat(61)}</p>
                <div className="searchbox-top">
                    <p>in the search box</p>
                </div>
            </main>
            <aside className="app-sidebar">
                <p>in the menu</p>
            </aside>
            <p>elsewhere on the page</p>
            <SelectionSearch onSearch={onSearch} />
        </>,
        OUTLINE,
    );
    return onSearch;
}

const chip = () => screen.queryByRole("button", { name: "Search in App" });

describe("SelectionSearch", () => {
    it.each([
        ["a value type", false],
        ["in the menu", true],
    ])("searches for %j, saying whether it came from the menu", (text, fromMenu) => {
        const onSearch = show();
        select(text);
        expect(chip()!.parentElement).toHaveStyle({ top: "226px" });
        fireEvent.pointerDown(chip()!);
        fireEvent.click(chip()!);
        expect(onSearch).toHaveBeenCalledWith(text, fromMenu);
        expect(chip()).not.toBeInTheDocument();
    });

    it.each(["x", "y".repeat(61), "in the search box", "elsewhere on the page"])("offers nothing for %j", (text) => {
        show();
        select(text);
        expect(chip()).not.toBeInTheDocument();
    });

    it("goes when the selection does", () => {
        show();
        select("a value type");
        act(() => {
            window.getSelection()!.removeAllRanges();
            fireEvent.scroll(window);
            vi.advanceTimersByTime(250);
        });
        expect(chip()).not.toBeInTheDocument();
    });

    it.each([
        [200, "260px"],
        [50, "170px"],
        [700, "590px"],
    ])("stays clear of a phone's own bar for a selection at %i px", (top, at) => {
        touch = true;
        rect = { top, bottom: top + 20, left: 100, width: 40 };
        show();
        select("a value type");
        expect(chip()!.parentElement).toHaveStyle({ top: at });
    });

    it("offers to bookmark what holds a selection in the lesson, and says so", () => {
        show();
        select("x");
        fireEvent.click(screen.getByRole("button", { name: "Bookmark Subsection" }));
        expect(screen.getByRole("status")).toHaveTextContent("Bookmarked M1");
    });
});
