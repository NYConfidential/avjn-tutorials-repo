import { OUTLINE } from "../../test/render";
import { buildMenuTree, flattenVisible } from "./menuTree";
import { onTreeKeyDown } from "./treeKeys";
import type { KeyboardEvent } from "react";
import { describe, expect, it, vi } from "vitest";

const items = buildMenuTree(OUTLINE.modules, {});

/** Presses a key on one item, with these items open. */
function press(key: string, id: string, expanded: Record<string, boolean> = { "1": true }) {
    const row = document.createElement("li");
    row.setAttribute("role", "treeitem");
    row.dataset.id = id;
    const actions = { focusItem: vi.fn(), setOpen: vi.fn(), select: vi.fn() };
    const preventDefault = vi.fn();
    const event = { key, target: row, preventDefault } as unknown as KeyboardEvent<HTMLUListElement>;

    onTreeKeyDown(event, { visible: flattenVisible(items, expanded), expanded, ...actions });
    return { ...actions, preventDefault };
}

describe("onTreeKeyDown", () => {
    it.each([
        ["ArrowDown", "1", "1.1"],
        ["ArrowUp", "1.1", "1"],
        ["Home", "1.2", "1"],
        ["End", "1", "2"],
        ["ArrowRight", "1", "1.1"],
        ["ArrowLeft", "1.1", "1"],
    ])("moves with %s from %s to %s", (key, from, to) => {
        expect(press(key, from).focusItem).toHaveBeenCalledWith(to);
    });

    it("opens with Right and closes with Left", () => {
        expect(press("ArrowRight", "1.1").setOpen).toHaveBeenCalledWith(expect.objectContaining({ id: "1.1" }), true);
        expect(press("ArrowLeft", "1").setOpen).toHaveBeenCalledWith(expect.objectContaining({ id: "1" }), false);
    });

    it.each(["Enter", " "])("picks with %j", (key) => {
        expect(press(key, "1.1").select).toHaveBeenCalledWith(expect.objectContaining({ id: "1.1" }));
    });

    it("leaves other keys and unknown items to the browser", () => {
        expect(press("a", "1").preventDefault).not.toHaveBeenCalled();
        expect(press("Enter", "9").preventDefault).not.toHaveBeenCalled();
    });
});
