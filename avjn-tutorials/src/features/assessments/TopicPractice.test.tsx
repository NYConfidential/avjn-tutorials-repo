import { CURRICULUM, loadedStore, renderApp, stubLayout } from "../../test/content";
import { nodeSelected } from "../curriculum/curriculumSlice";
import { interviewRated, quizAttempted } from "../progress/progressSlice";
import { TopicPractice } from "./TopicPractice";
import { act, fireEvent, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const module = CURRICULUM.modules[0];

beforeEach(() => {
    stubLayout();
    // The questions' files are in the store already; any other request fails.
    vi.stubGlobal("fetch", () => Promise.resolve(new Response("", { status: 404 })));
    return () => vi.unstubAllGlobals();
});

function open(store = loadedStore(), topicId = "1.1.1") {
    return renderApp(<TopicPractice module={module} topicId={topicId} topicTitle="Numbers" />, store);
}

describe("TopicPractice", () => {
    it("shows a badge with the number of questions, with best scores and ratings under it", () => {
        const store = loadedStore();
        store.dispatch(quizAttempted({ quizId: "1-quiz-1", score: { correct: 2, total: 2 } }));
        store.dispatch(interviewRated({ questionId: "1-iq-1", rating: "known" }));
        store.dispatch(interviewRated({ questionId: "1-iq-2", rating: "review" }));
        open(store);
        expect(screen.getByRole("button", { name: "Open quiz, 3 questions" })).toHaveTextContent("Quiz · 3");
        expect(screen.getByText("Best: 2 of 2 (100%)")).toBeInTheDocument();
        expect(screen.getByText("1 known · 1 to review")).toBeInTheDocument();
    });

    it("opens a panel as a place of its own and closes it again", async () => {
        const { store } = open();
        fireEvent.click(screen.getByRole("button", { name: "Open quiz, 3 questions" }));
        expect(store.getState().curriculum.selectedNodeId).toBe("1.1.1.quizzes");
        expect(await screen.findByText("About counting.")).toBeInTheDocument();
        fireEvent.click(screen.getAllByRole("button", { name: "Close" })[0]);
        expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });

    it("opens the interview for a link to one of its questions", async () => {
        const { store } = open();
        act(() => void store.dispatch(nodeSelected("1.1.1.interview/1-iq-2")));
        expect(await screen.findByText("Why 1-iq-2?")).toBeInTheDocument();
        expect(screen.getByRole("dialog", { name: "Interview: Numbers" })).toBeInTheDocument();
    });

    it("says when a topic has no questions written", () => {
        open(loadedStore(), "1.1.2");
        expect(screen.getAllByText("Not written yet.")).toHaveLength(2);
        expect(screen.queryByRole("button")).not.toBeInTheDocument();
    });

    it("says it is loading, then why it could not", async () => {
        const store = loadedStore();
        const other = { ...module, quizFile: "quizzes/none.json", interviewFile: null };
        renderApp(<TopicPractice module={other} topicId="1.1.1" topicTitle="Numbers" />, store);
        expect(screen.getByText("Loading…")).toBeInTheDocument();
        expect(await screen.findByText(/none\.json|404/)).toBeInTheDocument();
    });
});
