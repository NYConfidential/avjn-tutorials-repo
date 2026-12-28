import { FakeObserver, renderStoreHook, stubObservers } from "../../test/hooks";
import { queryChanged } from "./searchSlice";
import { useEnlargeCurrent } from "./useEnlargeCurrent";
import { act, fireEvent } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

beforeEach(() => {
    stubObservers();
    vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(40);
    vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(260);
    vi.spyOn(Element.prototype, "clientWidth", "get").mockReturnValue(260);
    vi.spyOn(Element.prototype, "getBoundingClientRect").mockReturnValue({ left: 0, width: 260 } as DOMRect);
    document.body.innerHTML = `
        <div class="app-sidebar">
            <div class="searchbox-card"><input></div>
            <button class="searchbox-step">next</button>
            <div role="tree"><div class="tree-row hit-current">row</div></div>
        </div>
        <p>elsewhere</p>`;
    return () => {
        document.body.innerHTML = "";
        vi.unstubAllGlobals();
    };
});

const row = () => document.querySelector<HTMLElement>(".tree-row")!;
const enlarged = () => row().hasAttribute("data-enlarged");
const find = (selector: string) => document.querySelector(selector)!;

describe("useEnlargeCurrent", () => {
    it("magnifies the current match to fill the menu", () => {
        const { unmount } = renderStoreHook(useEnlargeCurrent);
        expect(row().style.width).toBe("200px");
        expect(row().style.transform).toContain("scale(1.3)");
        expect(row().style.marginBottom).toBe("2px");
        unmount();
        expect(enlarged()).toBe(false);
        expect(row().style.width).toBe("");
    });

    it("rests once the reader taps elsewhere, and magnifies again on a step or a new search", () => {
        const { store } = renderStoreHook(useEnlargeCurrent);
        fireEvent.click(find("p"));
        expect(enlarged()).toBe(false);
        expect(row()).toHaveAttribute("data-rested");
        fireEvent.click(find(".searchbox-step"));
        act(() => FakeObserver.made[0].callback([]));
        expect(enlarged()).toBe(true);
        fireEvent.click(find("p"));
        act(() => void store.dispatch(queryChanged("new")));
        expect(enlarged()).toBe(true);
    });

    it("rests on a key in the menu, but not on Tab, and Enter in the box brings it back", () => {
        renderStoreHook(useEnlargeCurrent);
        fireEvent.keyDown(row(), { key: "Tab" });
        fireEvent.keyDown(find("p"), { key: "ArrowDown" });
        expect(enlarged()).toBe(true);
        fireEvent.keyDown(row(), { key: "ArrowDown" });
        expect(enlarged()).toBe(false);
        fireEvent.keyDown(find("input"), { key: "Enter" });
        act(() => FakeObserver.made[0].callback([]));
        expect(enlarged()).toBe(true);
    });

    it("leaves a menu that isn't laid out alone", () => {
        vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(0);
        renderStoreHook(useEnlargeCurrent);
        expect(enlarged()).toBe(false);
    });
});
