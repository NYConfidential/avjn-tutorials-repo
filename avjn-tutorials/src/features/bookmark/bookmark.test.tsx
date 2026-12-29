import { bookmarkPath } from "./bookmarkPath";
import { spotOnScreen } from "./spotOnScreen";
import { afterEach, describe, expect, it, vi } from "vitest";

afterEach(() => {
    document.body.innerHTML = "";
    vi.restoreAllMocks();
});

describe("bookmarkPath", () => {
    it("spells the way down to the place", () => {
        expect(bookmarkPath("17.1.1.1.3")).toBe("M17 › L1 › T1 › S1 › s1.3");
        expect(bookmarkPath("2.1")).toBe("M2 › L1");
    });
});

describe("spotOnScreen", () => {
    it("is the last heading at the top of the screen, and none above the first", () => {
        document.body.innerHTML =
            '<main class="app-main"><section class="node" id="1.1.1.1"></section>' +
            '<article class="subsection" id="1.1.1.1.1"></article><article class="subsection" id="1.1.1.1.2"></article></main>';
        const tops: Record<string, number> = { "1.1.1.1": -300, "1.1.1.1.1": 40, "1.1.1.1.2": 400 };
        vi.spyOn(HTMLElement.prototype, "getClientRects").mockReturnValue([{}] as unknown as DOMRectList);
        vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) {
            return { top: tops[this.id] ?? 0, bottom: 0 } as DOMRect;
        });

        expect(spotOnScreen()).toBe("1.1.1.1.1");

        tops["1.1.1.1"] = tops["1.1.1.1.1"] = 300;
        expect(spotOnScreen()).toBeNull();
    });
});
