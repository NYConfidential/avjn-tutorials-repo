import { appStore, renderApp, stubLayout } from "../../test/content";
import { PageSearch } from "./PageSearch";
import { DEFAULT_OPTIONS, elsewhereCounted, optionsChanged, queryChanged, searchOpened } from "./searchSlice";
import { act, fireEvent, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const page = vi.hoisted(() => ({
    value: { active: false, count: 0, index: 0, step: vi.fn(), jump: vi.fn(), error: "" },
}));

vi.mock("./usePageSearch", () => ({ usePageSearch: () => page.value }));

beforeEach(() => {
    stubLayout();
    page.value = { active: false, count: 0, index: 0, step: vi.fn(), jump: vi.fn(), error: "" };
});

function show(found: Partial<typeof page.value> = {}) {
    Object.assign(page.value, found);
    const store = appStore();
    store.dispatch(searchOpened("page"));
    store.dispatch(queryChanged("ab"));
    store.dispatch(elsewhereCounted(8));
    const onElsewhere = vi.fn();
    renderApp(<PageSearch onElsewhere={onElsewhere} />, store);
    return { store, onElsewhere };
}

const status = () => screen.getByRole("status").textContent;
const press = (name: string) => fireEvent.click(screen.getByRole("button", { name }));

describe("PageSearch", () => {
    it("says where it is among the matches, and moves through them or elsewhere", () => {
        const { onElsewhere } = show({ active: true, count: 3, index: 1 });
        expect(status()).toBe("2 of 3");
        press("First match");
        press("Last match");
        press("Next match");
        expect(page.value.jump.mock.calls).toEqual([["first"], ["last"]]);
        expect(page.value.step).toHaveBeenCalledWith(1);
        press("Elsewhere (8)");
        expect(onElsewhere).toHaveBeenCalled();
    });

    it.each([
        [{ active: true }, "Not on this page."],
        [{ error: "Bad pattern." }, "Bad pattern."],
        [{}, ""],
    ])("says %o", (found, text) => {
        show(found);
        expect(status()).toBe(text);
    });

    it("warns when there is nowhere to look, and closes", () => {
        const { store } = show({ active: true });
        const nowhere = { text: false, types: false, quizzes: false, interview: false };
        act(() => void store.dispatch(optionsChanged({ ...DEFAULT_OPTIONS, titles: false, code: false, areas: nowhere })));
        expect(screen.getByRole("alert")).toHaveTextContent("tick at least one place");
        expect(status()).toBe("");
        fireEvent.change(screen.getByRole("searchbox"), { target: { value: "abc" } });
        expect(store.getState().search.query).toBe("abc");
        press("Close search");
        expect(store.getState().search.open).toBe(false);
    });
});
