import { appStore, renderApp } from "../../test/content";
import type { MenuItem } from "./menuTree";
import { TreeItem, type TreeState } from "./TreeItem";
import { fireEvent, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

const leaf = { id: "1.1", title: "A lesson", level: "lesson", depth: 1, expandable: false, children: [] } as unknown as MenuItem;

const top = {
    id: "1",
    title: "A module",
    level: "module",
    depth: 0,
    expandable: true,
    soon: true,
    children: [leaf],
} as unknown as MenuItem;

function show(item: MenuItem, over: Partial<TreeState> = {}) {
    const tree: TreeState = {
        currentId: null,
        tabStopId: "1",
        expanded: {},
        search: { byId: new Map(), matcher: null } as unknown as TreeState["search"],
        currentHit: undefined,
        setOpen: vi.fn(),
        select: vi.fn(),
        setFocusedId: vi.fn(),
        ...over,
    };

    renderApp(
        <ul role="tree">
            <TreeItem item={item} index={0} siblings={[item]} tree={tree} />
        </ul>,
        appStore(),
    );
    return tree;
}

const row = () => screen.getByText("A module").closest(".tree-row")!;

describe("TreeItem", () => {
    it("opens by its badge or arrow, and picks by the rest of the row", () => {
        const tree = show(top);
        fireEvent.click(row().querySelector(".level-label")!);
        fireEvent.click(row().querySelector(".tree-toggle")!);
        expect(tree.setOpen).toHaveBeenCalledTimes(2);
        expect(tree.select).not.toHaveBeenCalled();
        fireEvent.click(screen.getByText("A module"));
        expect(tree.select).toHaveBeenCalledWith(top);
        expect(screen.getByText("soon")).toBeInTheDocument();
    });

    it("marks the path to the current item and tells which row has the keyboard", () => {
        const tree = show(top, { currentId: "1.1", expanded: { "1": true } });
        expect(row()).toHaveClass("on-path");
        const [first, second] = screen.getAllByRole("treeitem");
        expect(second).toHaveAttribute("aria-selected", "true");
        fireEvent.focus(second);
        expect(tree.setFocusedId).toHaveBeenLastCalledWith("1.1");
        fireEvent.focus(first);
        expect(tree.setFocusedId).toHaveBeenLastCalledWith("1");
    });

    it("says while what is under it loads", () => {
        show({ ...top, loading: true } as MenuItem, { expanded: { "1": true } });
        expect(screen.getByText("Loading…")).toBeInTheDocument();
    });
});
