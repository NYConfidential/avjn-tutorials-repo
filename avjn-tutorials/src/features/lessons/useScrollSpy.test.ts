import { FakeObserver, renderStoreHook, stubObservers } from "../../test/hooks";
import { useScrollSpy } from "./useScrollSpy";
import { act } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

beforeEach(stubObservers);
afterEach(() => {
    vi.unstubAllGlobals();
    document.body.innerHTML = "";
});

const at = (element: Element, top: number) => Object.assign(element, { getBoundingClientRect: () => ({ top }) as DOMRect });

/** A lesson pane 400 high, so the line is at 100, with two sections and the end of the page. */
function lesson(first: number, second: number) {
    document.body.innerHTML =
        '<aside class="app-sidebar"></aside><main class="app-main" style="overflow-y: auto"><article>' +
        '<div class="node" id="1.1.1.1"></div><div class="node" id="1.1.1.2"></div><div class="lesson-end"></div>' +
        "</article></main>";
    const pane = document.querySelector("main")!;
    pane.getClientRects = () => [{}] as unknown as DOMRectList;
    at(pane, 0);
    Object.defineProperty(pane, "clientHeight", { value: 400 });
    const [one, two] = document.querySelectorAll(".node");
    at(one, first);
    at(two, second);
    return { pane, page: { current: document.querySelector("article") }, sidebar: document.querySelector("aside")! };
}

function spy(first: number, second: number) {
    const parts = lesson(first, second);
    const hook = renderStoreHook(() => useScrollSpy(parts.page, "1.1.1", true, 0));
    const active = () => hook.store.getState().curriculum.activeNodeId;

    const scroll = (target: Element | Window = window) =>
        act(() => void target.dispatchEvent(new Event("wheel", { bubbles: true })));

    return { ...parts, ...hook, active, scroll };
}

describe("useScrollSpy", () => {
    it("waits for the reader to scroll by hand after a pick", () => {
        const { active, sidebar, scroll } = spy(50, 300);

        act(() => FakeObserver.made[0].callback([]));
        scroll(sidebar);
        expect(active()).toBeNull();

        scroll();
        expect(active()).toBe("1.1.1.1");
    });

    it("names the last section above the line, or else the page", () => {
        const above = spy(150, 300);
        above.scroll();
        expect(above.active()).toBe("1.1.1");
        above.unmount();

        const both = spy(-200, 90);
        both.scroll();
        expect(both.active()).toBe("1.1.1.2");
    });

    it("lets the last heading in view win at the bottom", () => {
        const { active, pane, scroll } = spy(-200, 350);
        pane.scrollTop = 500;
        scroll();
        expect(active()).toBe("1.1.1.1");

        act(() => FakeObserver.made[1].callback([{ isIntersecting: true }]));

        expect(active()).toBe("1.1.1.2");
    });

    it("starts on a scrolling key, but not one typed into a box", () => {
        const { active, pane } = spy(50, 300);
        const input = pane.appendChild(document.createElement("input"));

        const press = (target: Element, key: string) =>
            act(() => void target.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true })));

        press(input, "End");
        press(pane, "a");
        expect(active()).toBeNull();

        press(pane, "PageDown");
        expect(active()).toBe("1.1.1.1");
    });

    it("watches the window instead of the pane once the page scrolls as on a phone", () => {
        const { pane } = spy(50, 300);
        expect(FakeObserver.made[0].options?.root).toBe(pane);

        pane.style.overflowY = "visible";
        window.dispatchEvent(new Event("resize"));

        expect(FakeObserver.made[2].options?.root).toBeNull();
        expect(FakeObserver.made[0].disconnected).toBe(true);
    });
});
