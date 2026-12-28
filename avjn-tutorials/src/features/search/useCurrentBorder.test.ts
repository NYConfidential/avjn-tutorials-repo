import { renderStoreHook } from "../../test/hooks";
import { queryChanged } from "./searchSlice";
import { useCurrentBorder } from "./useCurrentBorder";
import { act, fireEvent } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";

beforeEach(() => {
    document.body.innerHTML = `
        <div class="app-sidebar">
            <div class="searchbox-card"><input></div>
            <button class="searchbox-step">next</button>
            <div role="tree"><div class="tree-row hit-current">row</div></div>
        </div>
        <p>elsewhere</p>`;
    return () => {
        document.body.innerHTML = "";
    };
});

const find = (selector: string) => document.querySelector(selector)!;
const rested = () => find('[role="tree"]').hasAttribute("data-rested");

describe("useCurrentBorder", () => {
    it("takes the border off once the reader taps elsewhere, until a step or a new search", () => {
        const { store } = renderStoreHook(useCurrentBorder);
        expect(rested()).toBe(false);
        fireEvent.click(find("p"));
        expect(rested()).toBe(true);
        fireEvent.click(find(".searchbox-step"));
        expect(rested()).toBe(false);
        fireEvent.click(find("p"));
        act(() => void store.dispatch(queryChanged("new")));
        expect(rested()).toBe(false);
    });

    it("rests on a key in the menu, but not on Tab, and Enter in the box brings it back", () => {
        renderStoreHook(useCurrentBorder);
        fireEvent.keyDown(find(".tree-row"), { key: "Tab" });
        fireEvent.keyDown(find("p"), { key: "ArrowDown" });
        expect(rested()).toBe(false);
        fireEvent.keyDown(find(".tree-row"), { key: "ArrowDown" });
        expect(rested()).toBe(true);
        fireEvent.keyDown(find("input"), { key: "Enter" });
        expect(rested()).toBe(false);
    });

    it("has nothing to rest without a match", () => {
        find(".tree-row").classList.remove("hit-current");
        renderStoreHook(useCurrentBorder);
        fireEvent.click(find("p"));
        expect(rested()).toBe(false);
    });
});
