import { CONTENT, CURRICULUM, loadedStore, renderApp, stubLayout, subsection } from "../../test/content";
import { stubObservers } from "../../test/hooks";
import type { SubsectionNode } from "../../types/lesson";
import { narrationChanged } from "../settings/fontSettingsSlice";
import { SubsectionView } from "./SubsectionView";
import { act, fireEvent, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const visit = vi.hoisted(() => vi.fn());
vi.mock("./topicTypes", async (original) => ({ ...(await original<typeof import("./topicTypes")>()), visitType: visit }));

let scrolled: ReturnType<typeof stubLayout>;

beforeEach(() => {
    scrolled = stubLayout();
    stubObservers();
    return () => vi.unstubAllGlobals();
});

const stack = { type: "Stack<T>", language: "csharp", code: "class Stack<T>" };

const full = subsection("1.1.1.1.1", {
    explanation: "A Stack<T>, holds values.",
    declarations: [stack],
    codeExamples: [{ title: "Push", language: "csharp", code: "s.Push(1);" }],
    pitfalls: ["Popping when empty."],
    exercise: { prompt: "Write one.", starterCode: "// start", hints: [] },
    quiz: [{ id: "q", question: "Quick?", options: ["A", "B"], answerIndex: 0 }],
    sources: [{ name: "The docs", url: "https://example.com/", license: "MIT" }],
});

function show(node: SubsectionNode, curriculum = CURRICULUM) {
    return renderApp(<SubsectionView node={node} topicTypes={[stack]} onPick={() => {}} />, loadedStore(curriculum, CONTENT));
}

const plain = { ...CURRICULUM, modules: [{ ...CURRICULUM.modules[0], topicPractice: false }] };

describe("SubsectionView", () => {
    it("shows the explanation, examples, pitfalls, exercise and sources", () => {
        show(full);
        expect(screen.getByText("Example 1", { selector: ".example-jump" })).toBeInTheDocument();
        expect(screen.getByText("Popping when empty.")).toBeInTheDocument();
        fireEvent.click(screen.getByRole("button", { name: "Exercise" }));
        expect(screen.getByText("Write one.")).toBeInTheDocument();
        expect(screen.getByText("The docs")).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Discuss s1.1 with Claude" })).toBeInTheDocument();
        // Its topic has quiz questions of its own, so no quick ones here.
        expect(screen.queryByText("Quick?")).not.toBeInTheDocument();
    });

    it("has quick questions where topics have no quiz of their own", () => {
        show(full, plain);
        expect(screen.getByText("Quick?")).toBeInTheDocument();
    });

    it("links a type named in the text and under it", () => {
        show(full);
        const links = screen.getAllByRole("button", { name: "Stack<T>" });
        expect(links).toHaveLength(2);
        fireEvent.click(links[0]);
        expect(visit).toHaveBeenCalledWith(stack, "1.1.1.1.1", links[0], undefined);
        fireEvent.click(links[1]);
        expect(visit).toHaveBeenCalledTimes(2);
    });

    it("goes back to its top from its title", () => {
        show(full);
        fireEvent.click(screen.getByRole("button", { name: "Part 1.1.1.1.1" }));
        expect(scrolled).toHaveBeenCalledWith({ block: "start" });
    });

    it("has a Play button only while narration is on", async () => {
        vi.stubGlobal("speechSynthesis", { cancel: vi.fn(), getVoices: () => [] });
        vi.resetModules();
        const { SubsectionView: Speaking } = await import("./SubsectionView");
        const { store } = renderApp(<Speaking node={full} topicTypes={[stack]} onPick={() => {}} />, loadedStore());
        expect(screen.queryByRole("button", { name: "Listen to s1.1" })).not.toBeInTheDocument();
        act(() => void store.dispatch(narrationChanged(true)));
        expect(await screen.findByRole("button", { name: "Listen to s1.1" })).toBeInTheDocument();
        act(() => void store.dispatch(narrationChanged(false)));
        expect(screen.queryByRole("button", { name: "Listen to s1.1" })).not.toBeInTheDocument();
    });

    it("says when the content is still to come", () => {
        show(subsection("1.1.1.1.1", { explanation: " " }));
        expect(screen.getByText("Content coming soon.")).toBeInTheDocument();
        expect(screen.queryByRole("button", { name: /Discuss/ })).not.toBeInTheDocument();
        expect(screen.queryByText("Types:")).not.toBeInTheDocument();
    });
});
