import { loadedStore, renderApp, stubLayout, subsection } from "../../test/content";
import { stubObservers } from "../../test/hooks";
import type { BranchNode } from "../../types/lesson";
import { nodeSelected } from "../curriculum/curriculumSlice";
import { visitType } from "./topicTypes.ts";
import { TopicTypes } from "./TopicTypes.tsx";
import { act, fireEvent, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("./typeDescriptions", () => ({ fetchDescriptions: () => Promise.resolve({}) }));

const stack = { type: "Stack", namespace: "System", language: "csharp", code: "class Stack;" };
const queue = { type: "Queue", namespace: "System", language: "csharp", code: "class Queue;" };

const topic: BranchNode = {
    id: "1.1.1",
    title: "Numbers",
    parentId: "1.1",
    level: "topic",
    children: [subsection("1.1.1.1.1", { declarations: [stack, queue] })],
};

beforeEach(() => {
    stubLayout();
    stubObservers();
    vi.stubGlobal("requestAnimationFrame", (run: () => void) => (run(), 1));
    return () => vi.unstubAllGlobals();
});

function show() {
    return renderApp(
        <>
            <TopicTypes topic={topic} />
            <article className="subsection" id="1.1.1.1.1">
                <button type="button">link</button>
            </article>
        </>,
        loadedStore(),
    );
}

const button = (name: string | RegExp) => screen.getByRole("button", { name });
const area = () => button("Type definitions");
const header = (name: string) => button(new RegExp(`^System:\\W*${name}$`));
const isOpen = (element: HTMLElement) => element.getAttribute("aria-expanded") === "true";

describe("TopicTypes", () => {
    it("shows nothing for a topic that declares no types", () => {
        const { container } = renderApp(<TopicTypes topic={{ ...topic, children: [] }} />, loadedStore());
        expect(container).toBeEmptyDOMElement();
    });

    it("starts closed, and opens one type at a time from its header", () => {
        show();
        expect(isOpen(area())).toBe(false);
        fireEvent.click(area());
        expect(isOpen(area())).toBe(true);
        fireEvent.click(header("Stack"));
        fireEvent.click(header("Queue"));
        expect([isOpen(header("Stack")), isOpen(header("Queue"))]).toEqual([false, true]);
        fireEvent.click(header("Queue"));
        expect(isOpen(header("Queue"))).toBe(false);
    });

    it("expands every type and hides them again", () => {
        show();
        fireEvent.click(button("Expand all"));
        expect([isOpen(header("Stack")), isOpen(header("Queue"))]).toEqual([true, true]);
        fireEvent.click(button("Hide all"));
        expect(isOpen(header("Stack"))).toBe(false);
    });

    it("hides and shows a type's description", () => {
        // The description's text stands below the bar, so it hasn't been scrolled past.
        vi.spyOn(Element.prototype, "getBoundingClientRect").mockReturnValue({ top: 500, bottom: 600 } as DOMRect);
        show();
        fireEvent.click(area());
        fireEvent.click(header("Stack"));
        const description = () => screen.getAllByRole("button", { name: "Description" })[0];
        expect(isOpen(description())).toBe(true);
        fireEvent.click(description());
        expect(isOpen(description())).toBe(false);
        fireEvent.click(description());
        expect(isOpen(description())).toBe(true);
    });

    it("closes a description once it has been scrolled past", () => {
        show();
        fireEvent.click(area());
        fireEvent.click(header("Stack"));
        fireEvent.scroll(document);
        expect(isOpen(screen.getAllByRole("button", { name: "Description" })[0])).toBe(false);
    });

    it("opens the type a subsection's link leads to, with the way back until another pick", () => {
        const { store } = show();
        act(() => visitType(stack, "1.1.1.1.1", button("link")));
        expect(isOpen(area())).toBe(true);
        expect(isOpen(header("Stack"))).toBe(true);
        const back = button(/^Back to s1\.1$/);
        fireEvent.click(back);
        act(() => void store.dispatch(nodeSelected("1.1.1")));
        expect(screen.queryByRole("button", { name: /^Back to/ })).not.toBeInTheDocument();
    });
});
