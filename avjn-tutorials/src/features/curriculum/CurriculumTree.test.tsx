import { CURRICULUM, loadedStore, renderApp, stubLayout } from "../../test/content";
import { stubObservers } from "../../test/hooks";
import { queryChanged, searchOpened } from "../search/searchSlice";
import { CurriculumTree } from "./CurriculumTree";
import { act, fireEvent, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

beforeEach(() => {
    stubLayout();
    stubObservers();
    vi.stubGlobal("fetch", () => Promise.resolve(new Response("", { status: 404 })));
    return () => vi.unstubAllGlobals();
});

function show() {
    const onPick = vi.fn();
    const view = renderApp(<CurriculumTree modules={CURRICULUM.modules} onPick={onPick} />, loadedStore());
    const curriculum = () => view.store.getState().curriculum;
    return { onPick, curriculum, ...view };
}

const row = (title: string) => screen.getByText(title, { selector: ".tree-title, .tree-title *" });
const expand = () => fireEvent.click(screen.getAllByRole("button", { name: "Expand all" })[0]);

describe("CurriculumTree", () => {
    it("picks a lesson or a topic, opening the path to it", () => {
        const { onPick, curriculum } = show();
        expand();
        fireEvent.click(row("Values"));
        expect(curriculum().selectedNodeId).toBe("1.1");
        fireEvent.click(row("Numbers"));
        expect(curriculum().selectedPageId).toBe("1.1.1");
        expect(onPick).toHaveBeenCalledTimes(2);
    });

    it("opens a module's quizzes as a page of their own", () => {
        const { curriculum } = show();
        expand();
        fireEvent.click(document.querySelector(".tree-quizzes .tree-title")!);
        expect(curriculum().selectedNodeId).toContain("quizzes");
    });

    it("collapses everything again, and moves by the keyboard", () => {
        const { curriculum } = show();
        expand();
        expect(screen.getByText("Numbers")).toBeInTheDocument();
        fireEvent.click(screen.getAllByRole("button", { name: "Collapse all" })[0]);
        expect(screen.queryByText("Numbers")).not.toBeInTheDocument();
        const [first] = screen.getAllByRole("treeitem");
        act(() => first.focus());
        fireEvent.keyDown(first, { key: "ArrowDown" });
        expect(screen.getAllByRole("treeitem")[1]).toHaveFocus();
        fireEvent.keyDown(screen.getAllByRole("treeitem")[1], { key: "Enter" });
        expect(curriculum().selectedNodeId).toBe("2");
    });

    it("marks what a search finds and picks from the results", async () => {
        const { store, curriculum } = show();
        act(() => {
            store.dispatch(searchOpened("all"));
            store.dispatch(queryChanged("Numbers"));
        });
        await waitFor(() => expect(document.querySelector(".tree-row.hit mark")).not.toBeNull(), { timeout: 5000 });
        fireEvent.click(document.querySelector(".tree-row.hit mark")!);
        expect(curriculum().selectedNodeId).toContain("1.1.1");
    });
});
