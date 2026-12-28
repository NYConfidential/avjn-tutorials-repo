import { newStore, renderStoreHook } from "../../test/hooks";
import { OUTLINE } from "../../test/render";
import type { MenuSearch } from "../search/useMenuSearch";
import { collectIds } from "./menuPaths";
import { buildMenuTree } from "./menuTree";
import { useMenuOpenState } from "./useMenuOpenState";
import { act } from "@testing-library/react";
import { describe, expect, it } from "vitest";

const items = buildMenuTree(OUTLINE.modules, {});
const allIds = collectIds(items);
const button = () => Object.assign(document.createElement("button"), { scrollIntoView: () => {} });

const idle = { active: false, key: "", hits: [] } as unknown as MenuSearch;
const found = { active: true, key: "span", hits: [{ id: "2.1.1" }] } as unknown as MenuSearch;

const start = { modules: OUTLINE.modules, allIds, currentId: "1.1.1", navigationCount: 1, revealCount: 0, search: idle };

function menu() {
    const hook = renderStoreHook(useMenuOpenState, start, newStore());

    const open = () =>
        Object.keys(hook.result.current.expanded)
            .filter((id) => hook.result.current.expanded[id])
            .sort();

    const change = (next: Partial<typeof start>) => hook.rerender({ ...start, ...next });

    const toggle = (id: string, to: boolean) =>
        act(() => hook.result.current.setOpen({ id, module: OUTLINE.modules[0] } as (typeof items)[number], to));

    const all = (to: boolean) => act(() => hook.result.current.setAllOpen(to, button()));
    return { open, change, toggle, all };
}

describe("useMenuOpenState", () => {
    it("opens just the path to the current item", () => {
        const { open, change } = menu();
        expect(open()).toEqual(["1", "1.1", "1.1.1"]);

        change({ currentId: "2.1.1" });

        expect(open()).toEqual(["2", "2.1", "2.1.1"]);
    });

    it("keeps a toggle by hand until the current item changes", () => {
        const { open, change, toggle } = menu();

        toggle("2", true);
        expect(open()).toEqual(["1", "1.1", "1.1.1", "2"]);

        change({ currentId: "1.2", navigationCount: 2 });
        expect(open()).toEqual(["1", "1.2"]);
    });

    it("keeps Expand all and Collapse all while the lesson scrolls, until the next pick", () => {
        const { open, change, toggle, all } = menu();

        all(true);
        change({ currentId: "1.1.2" });
        expect(open()).toHaveLength(allIds.size);

        all(false);
        toggle("2", true);
        change({ currentId: "1.2" });
        expect(open()).toEqual(["2"]);

        change({ currentId: "1.2", navigationCount: 2 });
        expect(open()).toEqual(["1", "1.2"]);
    });

    it("opens the path to a tapped badge on top of those choices", () => {
        const { open, change, all } = menu();
        all(false);

        change({ currentId: "2.1.1", revealCount: 1 });

        expect(open()).toEqual(["2", "2.1"]);
    });

    it("opens the paths to a search's matches, and puts the menu back after it", () => {
        const { open, change, toggle, all } = menu();

        change({ search: found });
        expect(open()).toEqual(["2", "2.1"]);

        toggle("1", true);
        expect(open()).toEqual(["1", "2", "2.1"]);

        all(false);
        expect(open()).toEqual([]);
        all(true);
        expect(open()).toHaveLength(allIds.size);

        change({ search: idle });
        expect(open()).toEqual(["1", "1.1", "1.1.1"]);
    });
});
