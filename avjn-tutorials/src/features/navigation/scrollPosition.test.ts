import { readScroll, restoreScroll } from "./scrollPosition";
import { afterEach, describe, expect, it, vi } from "vitest";

function lesson(overflow: string) {
    const main = document.body.appendChild(document.createElement("main"));
    main.className = "app-main";
    main.style.overflowY = overflow;
    main.getClientRects = () => [{}] as unknown as DOMRectList;
    return main;
}

const nextFrame = () => new Promise((done) => window.requestAnimationFrame(done));

afterEach(() => {
    document.body.innerHTML = "";
});

describe("the saved scroll position", () => {
    it("is the lesson pane's beside the menu, and comes back", async () => {
        const main = lesson("auto");
        main.scrollTop = 120;
        const saved = readScroll()!;
        main.scrollTop = 0;

        restoreScroll(saved);
        await nextFrame();

        expect(saved).toEqual({ top: 120, stacked: false });
        expect(main.scrollTop).toBe(120);
    });

    it("is measured from the lesson's top where the whole page scrolls", () => {
        const main = lesson("visible");
        main.getBoundingClientRect = () => ({ top: -80 }) as DOMRect;

        expect(readScroll()).toEqual({ top: 80, stacked: true });
    });

    it("is none while the lesson isn't showing", () => {
        expect(readScroll()).toBeNull();
        lesson("auto").getClientRects = () => [] as unknown as DOMRectList;
        expect(readScroll()).toBeNull();
    });

    it("isn't restored into the other layout", () => {
        lesson("auto");
        const scrollTo = vi.spyOn(window, "scrollTo");

        expect(restoreScroll({ top: 50, stacked: true })).toBeNull();
        expect(scrollTo).not.toHaveBeenCalled();
    });
});
