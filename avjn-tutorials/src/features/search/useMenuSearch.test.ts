import { newStore, renderStoreHook } from "../../test/hooks";
import { OUTLINE } from "../../test/render";
import { buildMenuTree } from "../curriculum/menuTree";
import { DEFAULT_OPTIONS, optionsChanged, queryChanged, searchOpened } from "./searchSlice";
import { useMenuSearch } from "./useMenuSearch";
import { act, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

const modules = OUTLINE.modules;
const items = buildMenuTree(modules, {});

function search(query: string, store = newStore()) {
    store.dispatch(searchOpened("all"));
    store.dispatch(queryChanged(query));
    return renderStoreHook(() => useMenuSearch(items, modules), undefined, store);
}

describe("useMenuSearch", () => {
    it("finds the matches, and steps round them", () => {
        const { result } = search("topic");

        expect(result.current.active).toBe(true);
        expect(result.current.hits.map((h) => h.id)).toEqual(["1.1.1", "1.1.2", "1.2.1", "2.1.1"]);

        act(() => result.current.step(-1));
        expect(result.current.index).toBe(3);
        act(() => result.current.step(1));
        act(() => result.current.step(1));
        expect([result.current.index, result.current.moves]).toEqual([1, 3]);
        act(() => result.current.restart());
        expect(result.current.index).toBe(0);
    });

    it("follows the typing only once it pauses", async () => {
        const { result, store } = search("first");

        act(() => void store.dispatch(queryChanged("second")));
        expect(result.current.hits.map((h) => h.id)).toContain("1.1.1");

        await waitFor(() => expect(result.current.hits.map((h) => h.id)).toEqual(["1.1.2", "1.2", "2"]));
    });

    it("loads every module's file, and counts those that failed", async () => {
        localStorage.setItem("tutorial:data-source", "static");
        vi.spyOn(window, "fetch").mockResolvedValue(new Response("", { status: 404 }));
        const withFiles = modules.map((m) => ({ ...m, contentFile: `lessons/module-0${m.id}.json` }));
        const store = newStore();
        store.dispatch(searchOpened("all"));

        const { result } = renderStoreHook(() => useMenuSearch(items, withFiles), undefined, store);

        expect(result.current.total).toBe(2);
        await waitFor(() => expect(result.current.failed).toBe(2));
        expect(result.current.loading).toBe(0);
    });

    it("says when a regular expression isn't one yet", () => {
        const store = newStore();
        store.dispatch(optionsChanged({ ...DEFAULT_OPTIONS, regex: true }));

        const { result } = search("to(", store);

        expect(result.current.error).toContain("isn't a valid regular expression");
        expect(result.current.active).toBe(false);
    });
});
