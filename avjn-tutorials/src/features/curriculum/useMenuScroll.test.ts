import { newStore, renderStoreHook } from "../../test/hooks";
import { elsewhereOpened } from "../search/searchSlice";
import type { MenuSearch } from "../search/useMenuSearch";
import { useMenuScroll } from "./useMenuScroll";
import { act } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const noSearch = { active: false, key: "", hits: [], index: 0, moves: 0, loading: 0, restart: vi.fn() };

const box = (element: Element, top: number, bottom: number) =>
    Object.assign(element, { getBoundingClientRect: () => ({ top, bottom }) as DOMRect });

/** A menu 500 high that scrolls, with one row for 1.1.1 at `rowTop`. */
function page(rowTop: number) {
    document.body.innerHTML =
        '<aside class="app-sidebar"><ul><li data-id="1.1.1" tabindex="-1"><div class="tree-row"></div></li></ul></aside>' +
        '<main class="app-main" style="overflow-y: visible"></main>';
    const sidebar = document.querySelector("aside")!;
    const row = document.querySelector<HTMLElement>(".tree-row")!;
    const main = document.querySelector("main")!;
    Object.defineProperty(sidebar, "scrollHeight", { value: 2000 });
    Object.defineProperty(sidebar, "clientHeight", { value: 500 });
    sidebar.scrollTo = vi.fn();
    row.scrollIntoView = vi.fn();
    box(sidebar, 0, 500);
    box(row, rowTop, rowTop + 30);
    return { sidebar, row, main };
}

function start(extra: Partial<Parameters<typeof useMenuScroll>[0]> = {}, store = newStore()) {
    const props = {
        treeRef: { current: document.querySelector("ul") },
        currentId: "1.1.1",
        expanded: {},
        navigationCount: 0,
        revealCount: 0,
        manualActive: false,
        search: noSearch as unknown as MenuSearch,
        searchOpen: false,
        bulkFromRef: { current: null as HTMLElement | null },
        ...extra,
    };

    const hook = renderStoreHook(useMenuScroll, props, store);
    return { ...hook, props, change: (next: Partial<typeof props>) => hook.rerender({ ...props, ...next }) };
}

beforeEach(() => vi.stubGlobal("CSS", { supports: () => false }));
afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
    document.body.innerHTML = "";
});

describe("following the current item", () => {
    it("scrolls the menu to a picked row below or above what shows", () => {
        // Well past the moment the reader last used the menu.
        vi.spyOn(performance, "now").mockReturnValue(10_000);
        const below = page(600);
        start();
        expect(below.sidebar.scrollTo).toHaveBeenLastCalledWith({ top: 138, behavior: "smooth" });

        const above = page(-50);
        const { change } = start({ navigationCount: 0 });
        change({ navigationCount: 1 });
        expect(above.sidebar.scrollTo).toHaveBeenLastCalledWith({ top: -58, behavior: "auto" });
    });

    it("stays put for a row already in view", () => {
        const { sidebar } = page(100);

        start();

        expect(sidebar.scrollTo).not.toHaveBeenCalled();
    });

    it("doesn't pull the menu from under a reader using it", () => {
        const { sidebar } = page(600);
        vi.spyOn(performance, "now").mockReturnValue(10_000);
        const { change } = start({ currentId: null });
        sidebar.dispatchEvent(new Event("wheel"));

        change({ currentId: "1.1.1" });

        expect(sidebar.scrollTo).not.toHaveBeenCalled();
    });

    it("brings a tapped badge's row to the middle, with the focus and a ring", () => {
        const { sidebar, row } = page(600);
        const { change } = start({ currentId: null });

        change({ currentId: "1.1.1", revealCount: 1 });

        expect(sidebar.scrollTo).toHaveBeenLastCalledWith({ top: 365, behavior: "auto" });
        expect(row).toHaveAttribute("data-revealed");
        expect(row.parentElement).toHaveFocus();
        row.dispatchEvent(new Event("animationend"));
        expect(row).not.toHaveAttribute("data-revealed");
    });
});

describe("keeping the lesson still on a phone", () => {
    it("makes up for rows that open above it while the reader is in the lesson", () => {
        const { main } = page(100);
        const scrollBy = vi.spyOn(window, "scrollBy").mockImplementation(() => {});
        box(main, -200, 0);
        const { change } = start({ currentId: null });

        box(main, -150, 0);
        change({ expanded: { "1": true } });

        expect(scrollBy).toHaveBeenCalledWith(0, 50);
    });

    it("keeps the Expand all button that was pressed in view", () => {
        page(100);
        const button = Object.assign(document.createElement("button"), { scrollIntoView: vi.fn() });
        const { props, change } = start();

        props.bulkFromRef.current = button;
        change({ expanded: { "1": true } });

        expect(button.scrollIntoView).toHaveBeenCalledWith({ block: "nearest" });
    });
});

describe("a search's matches", () => {
    const search = { ...noSearch, active: true, key: "span", hits: [{ id: "1.1.1" }] } as unknown as MenuSearch;

    it("brings a new search's first match to the top, and a step's into view", () => {
        vi.useFakeTimers();
        const { row } = page(100);
        const { change } = start({ search, searchOpen: true });

        vi.advanceTimersByTime(100);
        expect(row.scrollIntoView).toHaveBeenLastCalledWith({ block: "start" });

        change({ search: { ...search, moves: 1 } });
        expect(row.scrollIntoView).toHaveBeenLastCalledWith({ block: "nearest" });
    });

    it("focuses the first match after Elsewhere", () => {
        vi.useFakeTimers();
        const { row } = page(100);
        const store = newStore();
        store.dispatch(elsewhereOpened());

        start({ search }, store);
        act(() => void vi.advanceTimersByTime(100));

        expect(row.parentElement).toHaveFocus();
        expect(store.getState().search.toFirst).toBe(false);
    });

    it("goes back to the first match for Elsewhere first", () => {
        page(100);
        const restart = vi.fn();
        const store = newStore();
        store.dispatch(elsewhereOpened());

        const hits = [{ id: "1.1.1" }, { id: "1.1.2" }];
        start({ search: { ...search, hits, index: 1, restart } as unknown as MenuSearch }, store);

        expect(restart).toHaveBeenCalled();
    });
});
