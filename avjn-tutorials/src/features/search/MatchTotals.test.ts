import { newStore } from "../../test/hooks";
import type { Hit } from "./findHits";
import { MatchTotals } from "./MatchTotals";
import { searchOpened } from "./searchSlice";
import { act, render } from "@testing-library/react";
import { createElement } from "react";
import { Provider } from "react-redux";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

const hit = (id: string, count: number, named = 0) => ({ id, count, named }) as Hit;
const variable = (name: string) => document.documentElement.style.getPropertyValue(name);

function totals(hits: Hit[]) {
    const store = newStore();

    const view = (next: Hit[]) =>
        createElement(Provider, { store, children: createElement(MatchTotals, { hits: next, found: next }) });

    const { rerender } = render(view(hits));
    act(() => void vi.advanceTimersByTime(300));
    return { store, update: (next: Hit[]) => rerender(view(next)) };
}

describe("the badges' match counts", () => {
    it("add each item's matches to everything above it, marking what has some on a page", () => {
        const { store } = totals([hit("1.1.1", 2, 1), hit("1.1.2", 100), hit("2.quizzes", 5)]);

        expect(store.getState().search.totals).toMatchObject({
            "1": { count: 103, onPage: true },
            "1.1.1": { count: 3, onPage: true },
            "2": { count: 5, onPage: false },
        });
    });

    it("counts for Elsewhere what was found, while the menu shows none of it", () => {
        const store = newStore();
        store.dispatch(searchOpened("page"));
        const found = [hit("1.1.1", 2, 1), hit("2.1.1", 4)];
        render(createElement(Provider, { store, children: createElement(MatchTotals, { hits: [], found }) }));

        expect(store.getState().search.elsewhere).toBe(7);
    });

    it("leaves each level's widest badge length, and clears at once when the search does", () => {
        const { store, update } = totals([hit("1.1.1", 2), hit("1.1.2", 100)]);

        expect(variable("--count-3")).toBe(String("T2 (100)".length));
        expect(document.documentElement).toHaveAttribute("data-counting");

        update([]);

        expect(store.getState().search.totals).toEqual({});
        expect(variable("--count-3")).toBe("0");
        expect(document.documentElement).not.toHaveAttribute("data-counting");
    });
});
