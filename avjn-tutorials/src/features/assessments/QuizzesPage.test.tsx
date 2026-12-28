import { CURRICULUM, loadedStore, QUIZZES, renderApp, stubLayout } from "../../test/content";
import { assessmentSelected, quizOpened } from "../curriculum/curriculumSlice";
import { quizAttempted } from "../progress/progressSlice";
import { QuizzesPage } from "./QuizzesPage";
import { act, fireEvent, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const module = CURRICULUM.modules[0];
let scrolled: ReturnType<typeof stubLayout>;

beforeEach(() => {
    scrolled = stubLayout();
    vi.stubGlobal("requestAnimationFrame", (run: () => void) => (run(), 1));
    return () => vi.unstubAllGlobals();
});

function open() {
    const store = loadedStore();
    store.dispatch(assessmentSelected({ moduleId: "1", kind: "quizzes" }));
    return renderApp(<QuizzesPage module={module} data={QUIZZES} />, store);
}

describe("QuizzesPage", () => {
    it("lists the quizzes with the best score of each taken one", () => {
        const { store } = open();
        expect(screen.getByText("2 quizzes · 0 taken")).toBeInTheDocument();
        expect(screen.getAllByText(/Not taken yet/)).toHaveLength(2);

        act(() => void store.dispatch(quizAttempted({ quizId: "1-quiz-1", score: { correct: 1, total: 2 } })));
        expect(screen.getByText("2 quizzes · 1 taken")).toBeInTheDocument();
        expect(screen.getByText("Best: 1 of 2 (50%)")).toBeInTheDocument();
        expect(screen.getByRole("button", { name: /Retake ?quiz 1/ })).toBeInTheDocument();
    });

    it("starts a quiz in place of the list and returns to the one just left", () => {
        open();
        fireEvent.click(screen.getByRole("button", { name: /Start ?quiz 2/ }));
        expect(screen.getByText("Quiz 2")).toBeInTheDocument();
        expect(screen.queryByText("2 quizzes · 0 taken")).not.toBeInTheDocument();

        scrolled.mockClear();
        fireEvent.click(screen.getByRole("button", { name: "← All quizzes" }));
        expect(screen.getByRole("button", { name: /Start ?quiz 2/ })).toHaveFocus();
        expect(scrolled).toHaveBeenCalledWith({ block: "nearest" });
    });

    it("opens the quiz that holds a linked question", () => {
        const { store } = open();
        act(() => void store.dispatch(quizOpened({ moduleId: "1", quizId: "1-quiz-1-q2" })));
        expect(screen.getByRole("button", { name: "← All quizzes" })).toBeInTheDocument();
        expect(screen.getByText("About counting.")).toBeInTheDocument();
    });
});
