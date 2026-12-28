import App from "./App";
import { nodeSelected } from "./features/curriculum/curriculumSlice";
import { SEARCH_INPUT_ID, searchOpened } from "./features/search/searchSlice";
import { CURRICULUM, loadedStore, renderApp, stubLayout } from "./test/content";
import { stubObservers } from "./test/hooks";
import { act, fireEvent, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const screenIs = vi.hoisted(() => ({ stacked: false }));
vi.mock("./app/screen", async (original) => ({
    ...(await original<typeof import("./app/screen")>()),
    isStacked: () => screenIs.stacked,
}));
vi.mock("./features/curriculum/useCurriculum", async () => {
    const { CURRICULUM: data } = await import("./test/content");
    return {
        useCurriculum: () => ({ data, status: "succeeded", error: null, loadingText: "Loading…", sourceNote: null }),
    };
});

beforeEach(() => {
    stubLayout();
    stubObservers();
    screenIs.stacked = false;
    vi.stubGlobal("requestAnimationFrame", (run: () => void) => (run(), 1));
    vi.stubGlobal("fetch", () => Promise.resolve(new Response("", { status: 404 })));
    return () => vi.unstubAllGlobals();
});

const menu = () => document.getElementById("app-sidebar")!;
const toggle = () => screen.getByRole("button", { name: "Contents menu" });
const button = (name: string) => screen.getByRole("button", { name });

/** The app, then a pick: as it starts, the app goes to what the address names, which is nothing here. */
function open(page?: string) {
    const view = renderApp(<App />, loadedStore(CURRICULUM));
    if (page) {
        act(() => void view.store.dispatch(nodeSelected(page)));
    }
    return view;
}

describe("App", () => {
    it("opens and closes the contents menu", () => {
        open("1.1.1");
        const was = menu().hidden;
        fireEvent.click(toggle());
        expect(menu().hidden).toBe(!was);
        fireEvent.click(toggle());
        expect(menu().hidden).toBe(was);
    });

    it("opens the menu from the title", () => {
        open("1.1.1");
        if (!menu().hidden) {
            fireEvent.click(toggle());
        }
        fireEvent.click(screen.getByTitle("Back to the top, with the contents menu"));
        expect(menu().hidden).toBe(false);
    });

    it("searches the page from Search, and everything from Menu Search, closing each on a second press", async () => {
        vi.spyOn(Element.prototype, "getBoundingClientRect").mockReturnValue({ height: 20, bottom: 20, top: 0 } as DOMRect);
        const { store } = open("1.1.1");
        if (menu().hidden) {
            fireEvent.click(toggle());
        }
        const search = () => store.getState().search;
        /** The search loads when first opened; a second press counts once its box is there. */
        const box = () => waitFor(() => expect(document.getElementById(SEARCH_INPUT_ID)).not.toBeNull(), { timeout: 5000 });

        fireEvent.click(button("Search"));
        expect(search()).toMatchObject({ open: true, scope: "page" });
        await box();
        fireEvent.click(button("Search"));
        expect(search().open).toBe(false);

        fireEvent.click(button("Menu Search"));
        expect(search()).toMatchObject({ open: true, scope: "all" });
        await box();
        // With the menu's search beside the page, Search moves over to the page.
        fireEvent.click(button("Search"));
        expect(search().scope).toBe("page");
        await box();
        fireEvent.click(button("Menu Search"));
        await box();
        fireEvent.click(button("Menu Search"));
        expect(search().open).toBe(false);
    });

    it("starts on the first module's page, with Search still looking everywhere while the menu shows", () => {
        const { store } = open();
        if (menu().hidden) {
            fireEvent.click(toggle());
        }
        expect(screen.getByRole("heading", { name: "Lessons" })).toBeInTheDocument();
        fireEvent.click(button("Search"));
        expect(store.getState().search).toMatchObject({ open: true, scope: "all" });
    });

    it("hides the menu after a pick on a phone", () => {
        screenIs.stacked = true;
        const { store } = open("1.1.1");
        if (menu().hidden) {
            fireEvent.click(toggle());
        }
        expect(screen.queryByRole("button", { name: "Menu Search" })).not.toBeInTheDocument();
        act(() => void store.dispatch(searchOpened("page")));
        fireEvent.click(screen.getAllByRole("button", { name: /go to/, hidden: true })[0]);
        expect(menu().hidden).toBe(true);
    });

    it("shows a module's quizzes in place of the lesson", async () => {
        const { store } = open("1.1.1");
        const { assessmentSelected } = await import("./features/curriculum/curriculumSlice");
        act(() => void store.dispatch(assessmentSelected({ moduleId: "1", kind: "quizzes" })));
        expect(await screen.findByText("2 quizzes · 0 taken", undefined, { timeout: 5000 })).toBeInTheDocument();
    });
});
