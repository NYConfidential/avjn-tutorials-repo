import { toggleTitle } from "./oneRow";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

/** A subsection's header whose title has room for 100px of its own width. */
function header(width: number) {
    document.body.innerHTML = `<article class="subsection"><header><button><span class="one-row">A long title</span></button></header></article>`;
    const text = document.querySelector<HTMLElement>(".one-row")!;
    Object.defineProperties(text, { scrollWidth: { value: width }, clientWidth: { value: 100 } });

    return {
        button: document.querySelector("button")!,
        open: () => document.querySelector("header")!.hasAttribute("data-open"),
    };
}

describe("a title in one row", () => {
    beforeEach(() => void vi.stubGlobal("matchMedia", () => ({ matches: true })));
    afterEach(() => void vi.unstubAllGlobals());

    it("opens and closes a cut title", () => {
        const title = header(200);
        expect(toggleTitle(title.button)).toBe(true);
        expect(title.open()).toBe(true);
        expect(toggleTitle(title.button)).toBe(true);
        expect(title.open()).toBe(false);
    });

    it("leaves a title that fits", () => {
        const title = header(100);
        expect(toggleTitle(title.button)).toBe(false);
        expect(title.open()).toBe(false);
    });

    it("does nothing on a wide screen", () => {
        vi.stubGlobal("matchMedia", () => ({ matches: false }));
        const title = header(200);
        expect(toggleTitle(title.button)).toBe(false);
        expect(title.open()).toBe(false);
    });
});
