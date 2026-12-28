import { headerStuck, scrollPage, scrollToPart, scrollToType, stickyLine, stuckHeight } from "./stickyType";
import { afterEach, describe, expect, it, vi } from "vitest";

const sized = (element: Element, height: number) => Object.defineProperty(element, "offsetHeight", { value: height });

const at = (element: Element, top: number, bottom = top + 100) =>
    Object.assign(element, { getBoundingClientRect: () => ({ top, bottom }) as DOMRect });

/** A lesson pane holding the type definitions and one type, 300 down the screen. */
function page() {
    document.body.innerHTML =
        '<main style="overflow-y: auto"><div class="topic-types"><div class="topic-types-head"></div>' +
        '<figure style="margin-top: 8px"><figcaption></figcaption><pre></pre></figure></div></main>';
    const main = document.querySelector("main")!;
    const type = document.querySelector("figure")!;
    main.scrollBy = vi.fn();
    at(main, 50);
    at(type, 300, 900);
    sized(document.querySelector(".topic-types-head")!, 40);
    sized(document.querySelector("figcaption")!, 30);
    return { main, type };
}

afterEach(() => {
    document.body.innerHTML = "";
});

describe("a type's sticky header", () => {
    it("sticks under the area's header", () => {
        const { type } = page();

        expect(stickyLine(type)).toBe(90);
        expect(stuckHeight(type)).toBe(38);
        expect(stickyLine(document.createElement("div"))).toBe(0);
    });

    it("is stuck once the card starts above that line and hasn't passed it", () => {
        const { type } = page();

        expect(headerStuck(type, 90)).toBe(false);
        expect(headerStuck(type, 400)).toBe(true);
        expect(headerStuck(type, 1000)).toBe(false);
    });

    it("is brought just under the area's header, and a part of it under its own", () => {
        const { main, type } = page();

        scrollToType(type, false);
        expect(main.scrollBy).toHaveBeenLastCalledWith({ top: 202 });

        at(type.querySelector("pre")!, 500);
        scrollToPart(type, "pre");
        expect(main.scrollBy).toHaveBeenLastCalledWith({ top: 370 });
    });

    it("scrolls the window on a phone", () => {
        const scrollBy = vi.spyOn(window, "scrollBy").mockImplementation(() => {});

        scrollPage(document.createElement("div"), 25);

        expect(scrollBy).toHaveBeenCalledWith({ top: 25 });
    });
});
