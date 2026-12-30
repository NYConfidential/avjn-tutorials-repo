import { CONTENT, CURRICULUM, loadedStore, renderApp, stubLayout } from "../../test/content";
import { stubObservers } from "../../test/hooks";
import { fetchModuleContent } from "../content/lessonsSlice";
import { nodeSelected } from "../curriculum/curriculumSlice";
import { LessonPage } from "./LessonPage";
import { act, fireEvent, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

let scrolled: ReturnType<typeof stubLayout>;

beforeEach(() => {
    scrolled = stubLayout();
    stubObservers();
    vi.stubGlobal("fetch", () => Promise.resolve(new Response("", { status: 404 })));
    return () => vi.unstubAllGlobals();
});

function open(id: string | null, store = loadedStore()) {
    if (id) {
        store.dispatch(nodeSelected(id));
    }
    const onPick = vi.fn();
    const openMenu = vi.fn();
    return { onPick, openMenu, ...renderApp(<LessonPage onPick={onPick} openMenu={openMenu} />, store) };
}

const selected = (store: ReturnType<typeof loadedStore>) => store.getState().curriculum.selectedNodeId;

describe("LessonPage", () => {
    it("opens the menu when there is no page to show", () => {
        const { openMenu, container } = open("9");
        expect(openMenu).toHaveBeenCalledWith(true);
        expect(container).toBeEmptyDOMElement();
    });

    it("shows the first module when nothing is picked", () => {
        open(null);
        expect(screen.getByRole("heading", { name: "Lessons" })).toBeInTheDocument();
    });

    it("lists a module's lessons on its own page", () => {
        const { store, onPick } = open("1");
        expect(screen.getByRole("heading", { name: "Lessons" })).toBeInTheDocument();
        fireEvent.click(screen.getByRole("button", { name: "Values" }));
        expect(selected(store)).toBe("1.1");
        expect(onPick).toHaveBeenCalled();
    });

    it("says a module isn't written yet, on its page and on its lessons'", () => {
        const first = open("2");
        expect(screen.getByText("This module's content hasn't been written yet.")).toBeInTheDocument();
        first.unmount();
        const { store } = open("2.1");
        expect(screen.getByText("This module's content hasn't been written yet.")).toBeInTheDocument();
        fireEvent.click(screen.getByRole("button", { name: "Later" }));
        expect(selected(store)).toBe("2");
    });

    it("shows a lesson's topics without its goal, with its title leading back to the module", () => {
        const { store } = open("1.1");
        expect(screen.queryByText("Know your values.")).not.toBeInTheDocument();
        expect(screen.getByRole("heading", { name: "Topics" })).toBeInTheDocument();
        fireEvent.click(screen.getByRole("button", { name: "Values" }));
        expect(selected(store)).toBe("1");
    });

    it("shows a topic's sections and subsections with links up to the lesson and module", async () => {
        const { store } = open("1.1.1");
        expect(screen.getByText("Explains 1.1.1.1.1.")).toBeInTheDocument();
        scrolled.mockClear();
        fireEvent.click(screen.getByRole("button", { name: "Decimals" }));
        expect(scrolled).toHaveBeenCalledWith({ block: "start" });
        fireEvent.click(screen.getByRole("button", { name: "Values" }));
        expect(selected(store)).toBe("1.1");
    });

    it("shows introductions on the module, lesson and topic pages without a separate section", () => {
        const content = structuredClone(CONTENT);
        content.introduction = "Overview of the module.";
        const lesson = content.children[0];
        if (lesson.level !== "lesson") throw new Error("Expected a lesson");
        lesson.introduction = "Overview of the lesson.";
        const topic = lesson.children[0];
        if (topic.level !== "topic") throw new Error("Expected a topic");
        topic.introduction = "Overview of the topic.";
        topic.children.shift();

        const { store, container } = open(content.id, loadedStore(CURRICULUM, content));
        expect(screen.getByText("Overview of the module.")).toBeVisible();

        act(() => void store.dispatch(nodeSelected(lesson.id)));
        expect(screen.getByText("Overview of the lesson.")).toBeVisible();
        expect(screen.queryByText("Overview of the module.")).not.toBeInTheDocument();

        act(() => void store.dispatch(nodeSelected(topic.id)));
        expect(screen.getByText("Overview of the topic.")).toBeVisible();
        expect(screen.queryByText("Overview of the lesson.")).not.toBeInTheDocument();
        expect(screen.queryByRole("button", { name: "Topic Introduction" })).not.toBeInTheDocument();
        expect(container.querySelector('[id="1.1.1.1"]')).toBeNull();
        expect(screen.getByText("Explains 1.1.1.2.1.")).toBeVisible();

        scrolled.mockClear();
        act(() => void store.dispatch(nodeSelected("1.1.1.2.1")));
        expect(scrolled).toHaveBeenCalledWith({ block: "start" });
    });

    it("scrolls to the part picked below the page's title", () => {
        const { store } = open("1.1.1");
        scrolled.mockClear();
        act(() => void store.dispatch(nodeSelected("1.1.1.2")));
        expect(scrolled).toHaveBeenCalledWith({ block: "start" });
    });

    it("waits for a module that is on its way, and says why one failed", async () => {
        const store = loadedStore();
        store.dispatch(fetchModuleContent.pending("again", { id: "1", contentFile: "lessons/module-01.json" }));
        const first = open("1.1.1", store);
        expect(screen.getByRole("status")).toHaveTextContent("Loading Basics…");
        first.unmount();

        // Opening the page again tries the file again; this time it can't be had.
        store.dispatch(fetchModuleContent.rejected(new Error("Gone"), "again", { id: "1", contentFile: "x" }));
        open("1.1.1", store);
        expect(await screen.findByRole("alert")).toBeInTheDocument();
    });

    it("says when the file lacks the page, and when the API didn't answer", () => {
        const module = { ...CURRICULUM.modules[0], lessons: [{ id: "1.9", order: 9, title: "Lost", topics: [] }] };
        const first = open("1.9", loadedStore({ ...CURRICULUM, modules: [module] }));
        expect(screen.getByRole("alert")).toHaveTextContent("Lesson M1.L9 is missing from lessons/module-01.json.");
        first.unmount();

        open("1.1.1", loadedStore(CURRICULUM, { ...CONTENT, fromFiles: true }));
        expect(screen.getByRole("alert")).toHaveTextContent("this lesson is from the files");
    });
});
