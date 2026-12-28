import { showMatch } from "./showMatch";
import { afterEach, describe, expect, it, vi } from "vitest";

afterEach(() => {
    vi.restoreAllMocks();
    document.body.innerHTML = "";
    Reflect.deleteProperty(document, "elementFromPoint");
});

const at = (top: number) => ({ top, left: 0, height: 20 }) as DOMRect;

function page() {
    document.body.innerHTML = `<main class="app-main" style="overflow-y: auto">
        <div class="page-search"><div class="searchbox-top"></div></div>
        <header style="position: sticky">heading</header><p>match</p></main>`;
    vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(100);
    const main = document.querySelector("main")!;
    main.scrollBy = vi.fn();
    const range = document.createRange();
    range.selectNodeContents(document.querySelector("p")!);
    return { main, range };
}

describe("showMatch", () => {
    it("scrolls a match to just under the search box, even one already in view", () => {
        const { main, range } = page();
        range.getBoundingClientRect = () => at(300);

        showMatch(range);

        expect(main.scrollBy).toHaveBeenCalledExactlyOnceWith({ top: 192 });
    });

    it("moves a match out from under a pinned header", () => {
        const { main, range } = page();
        const header = document.querySelector("header")!;
        header.getBoundingClientRect = () => ({ bottom: 150 }) as DOMRect;
        range.getBoundingClientRect = () => at(108);
        document.elementFromPoint = vi.fn().mockReturnValueOnce(header).mockReturnValue(null);

        showMatch(range);

        expect(main.scrollBy).toHaveBeenLastCalledWith({ top: -50 });
    });
});
