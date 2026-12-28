import { newStore, renderStoreHook } from "../../test/hooks";
import { nodeSelected } from "../curriculum/curriculumSlice";
import { DEFAULT_OPTIONS, optionsChanged, queryChanged, resultOpened, searchOpened } from "./searchSlice";
import { usePageSearch } from "./usePageSearch";
import { act, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

/** jsdom has no layout, so every match is said to sit far below the screen. */
Range.prototype.getBoundingClientRect = () => ({ top: 2000, bottom: 2020 }) as DOMRect;

function page(html: string) {
    document.body.innerHTML = `<main class="app-main" style="overflow-y: auto"><div class="page-search"><div class="searchbox-top"></div></div>${html}</main>`;
    const main = document.querySelector("main")!;
    main.scrollBy = vi.fn();
    return main;
}

function search(query: string, store = newStore()) {
    store.dispatch(searchOpened("page"));
    store.dispatch(queryChanged(query));
    return renderStoreHook(() => usePageSearch(), undefined, store);
}

afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    document.body.innerHTML = "";
});

describe("usePageSearch", () => {
    it("counts the page's matches, steps and jumps through them, and scrolls to each", async () => {
        // Held back: showMatch's second look, a frame later, has its own test.
        vi.spyOn(window, "requestAnimationFrame").mockReturnValue(0);
        const main = page("<p>span, span and span</p>");
        const { result } = search("span");

        await waitFor(() => expect(result.current.count).toBe(3));
        await waitFor(() => expect(main.scrollBy).toHaveBeenCalledOnce());

        act(() => result.current.step(-1));
        expect(result.current.index).toBe(2);
        act(() => result.current.jump("first"));
        expect(result.current.index).toBe(0);
        act(() => result.current.jump("last"));
        expect(result.current.index).toBe(2);
        expect(main.scrollBy).toHaveBeenCalledTimes(4);
    });

    it("looks again when the page changes", async () => {
        const main = page("<p>span</p>");
        const { result } = search("span");
        await waitFor(() => expect(result.current.count).toBe(1));

        main.insertAdjacentHTML("beforeend", "<p>span</p>");

        await waitFor(() => expect(result.current.count).toBe(2));
    });

    it("goes to the first match again as a page fills in, until the reader takes over", async () => {
        const main = page("<p>a span</p>");
        const { result } = search("span");
        await waitFor(() => expect(main.scrollBy).toHaveBeenCalled());

        // Colouring a code box replaces its text, and the match with it.
        vi.mocked(main.scrollBy).mockClear();
        main.querySelector("p")!.textContent = "the span";
        await waitFor(() => expect(main.scrollBy).toHaveBeenCalled());

        window.dispatchEvent(new Event("touchstart"));
        await act(() => new Promise((done) => setTimeout(done, 50)));
        vi.mocked(main.scrollBy).mockClear();
        main.insertAdjacentHTML("afterbegin", "<p>span</p>");
        await waitFor(() => expect(result.current.count).toBe(2));
        expect(main.scrollBy).not.toHaveBeenCalled();
    });

    it("starts at the item tapped in the menu", async () => {
        page('<p>span</p><div id="1.1.1.2"><p>span</p></div>');
        const store = newStore();
        store.dispatch(nodeSelected("1.1.1"));
        store.dispatch(searchOpened("all"));
        store.dispatch(queryChanged("span"));
        store.dispatch(resultOpened("1.1.1.2"));

        const { result } = renderStoreHook(() => usePageSearch(), undefined, store);

        await waitFor(() => expect(store.getState().search.start).toBeNull());
        expect(result.current.index).toBe(1);
    });

    it("highlights the matches and the current one, until the search goes", async () => {
        const highlights = new Map<string, unknown>();
        vi.stubGlobal("CSS", { highlights });
        vi.stubGlobal(
            "Highlight",
            class {
                priority = 0;
            },
        );
        page("<p>span</p>");
        const { result, unmount } = search("span");

        await waitFor(() => expect(result.current.count).toBe(1));
        expect([...highlights.keys()]).toEqual(["page-hit", "page-current"]);

        unmount();
        expect(highlights.size).toBe(0);
    });

    it("says when a regular expression isn't one yet", () => {
        page("<p>span</p>");
        const store = newStore();
        store.dispatch(optionsChanged({ ...DEFAULT_OPTIONS, regex: true }));

        const { result } = search("sp(", store);

        expect(result.current.error).toContain("isn't a valid regular expression");
        expect(result.current.active).toBe(false);
    });
});
