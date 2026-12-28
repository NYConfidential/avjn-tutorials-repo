import { FakeObserver, stubObservers } from "../../test/hooks";
import { useStuckTitle } from "./useStuckTitle";
import { render } from "@testing-library/react";
import { createElement, useRef } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

beforeEach(stubObservers);
afterEach(() => vi.unstubAllGlobals());

function Subsection() {
    const headerRef = useRef<HTMLElement>(null);
    const titleRef = useStuckTitle(headerRef);
    // The refs are only handed to React here, not read.
    // eslint-disable-next-line react-hooks/refs
    return createElement("section", null, createElement("header", { ref: headerRef }, createElement("span", { ref: titleRef })));
}

/** A header `down` its subsection, 90 high in full and `cut` high once stuck. */
function show(down: number, cut: number) {
    const { container } = render(createElement(Subsection));
    const header = container.querySelector("header")!;
    header.getBoundingClientRect = () => ({ top: down }) as DOMRect;
    Object.defineProperty(header, "offsetHeight", { get: () => ("stuck" in header.dataset ? cut : 90) });
    FakeObserver.made[0].callback([]);
    return header;
}

describe("useStuckTitle", () => {
    it("cuts a stuck header's title and makes up the height under it", () => {
        const header = show(200, 60);

        expect(header).toHaveAttribute("data-stuck");
        expect(header.style.marginBottom).toBe("30px");
    });

    it("needs no room for a short title", () => {
        const header = show(200, 90);

        expect(header).toHaveAttribute("data-stuck");
        expect(header.style.marginBottom).toBe("");
    });

    it("leaves a header at rest alone", () => {
        const header = show(0, 60);

        expect(header).not.toHaveAttribute("data-stuck");
    });
});
