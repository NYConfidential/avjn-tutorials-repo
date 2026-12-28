import { isPhone, isStacked, onStackedChange, paneScroller, scrollToTop } from "./screen";
import { describe, expect, it, vi } from "vitest";

/** Computed styles are only worked out for elements on the page. */
function pane(overflow: string) {
    const main = document.body.appendChild(document.createElement("main"));
    main.style.overflowY = overflow;
    main.scrollTo = vi.fn();
    return main;
}

describe("the screen", () => {
    it("asks the media queries for the layout", () => {
        const matchMedia = vi.spyOn(window, "matchMedia").mockReturnValue({ matches: true } as MediaQueryList);

        expect([isPhone(), isStacked()]).toEqual([true, true]);
        expect(matchMedia.mock.calls.map(([query]) => query)).toEqual(["(max-width: 600px)", "(max-width: 800px)"]);
    });

    it("tells of a change of layout until unsubscribed", () => {
        const query = { addEventListener: vi.fn(), removeEventListener: vi.fn() };
        vi.spyOn(window, "matchMedia").mockReturnValue(query as unknown as MediaQueryList);
        const listener = vi.fn();

        onStackedChange(listener)();

        expect(query.addEventListener).toHaveBeenCalledWith("change", listener);
        expect(query.removeEventListener).toHaveBeenCalledWith("change", listener);
    });

    it("scrolls the lesson pane when it has its own, else the window", () => {
        const scrollTo = vi.spyOn(window, "scrollTo").mockImplementation(() => {});
        const own = pane("auto");

        scrollToTop(own);
        expect(own.scrollTo).toHaveBeenCalledWith({ top: 0 });
        expect(paneScroller(own)).toBe(own);
        expect(scrollTo).not.toHaveBeenCalled();

        scrollToTop(pane("visible"));
        expect(scrollTo).toHaveBeenCalledWith({ top: 0 });
        expect(paneScroller(pane("visible"))).toBeNull();
        expect(paneScroller(null)).toBeNull();
    });
});
